import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '@/theme/ThemeProvider';
import { animations } from '@/theme/animations';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { triggerHaptic } from '@/utils/haptics';
import { BaseNeumorphicProps } from './types';

export interface NeumorphicSliderProps extends Omit<BaseNeumorphicProps, 'selected' | 'loading'> {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
  onChangeEnd?: (value: number) => void;
  showMarkers?: boolean;
}

export function NeumorphicSlider({
  value,
  min = 0,
  max = 100,
  step = 5,
  onChange,
  onChangeEnd,
  showMarkers = true,
  elevation = 3,
  disabled = false,
  haptics = true,
  accessibilityLabel = 'Algorithm control slider',
  style,
  testID,
}: NeumorphicSliderProps) {
  const { colors, getShadows, reducedMotion, hapticsEnabled } = useTheme();
  const [trackWidth, setTrackWidth] = useState(260);
  const [focused, setFocused] = useState(false);
  const thumbSize = 30;
  const usableWidth = Math.max(1, trackWidth - thumbSize);
  const lastHapticTick = useRef<number>(value);

  const clampedValue = Math.min(max, Math.max(min, value));
  const ratio = (clampedValue - min) / Math.max(1, max - min);

  const thumbX = useSharedValue(ratio * usableWidth);
  const thumbScale = useSharedValue(1);
  const dragStartX = useSharedValue(0);
  const shadows = getShadows(elevation);

  useEffect(() => {
    if (
      clampedValue !== lastHapticTick.current &&
      (Math.abs(clampedValue - lastHapticTick.current) >= 10 ||
        clampedValue === min ||
        clampedValue === max)
    ) {
      lastHapticTick.current = clampedValue;
      void triggerHaptic('sliderTick', haptics && hapticsEnabled);
    }
  }, [clampedValue, min, max, haptics, hapticsEnabled]);

  useEffect(() => {
    const nextX = ((clampedValue - min) / Math.max(1, max - min)) * usableWidth;
    if (reducedMotion) {
      thumbX.set(nextX);
    } else {
      thumbX.set(withTiming(nextX, { duration: 90 }));
    }
  }, [clampedValue, min, max, usableWidth, reducedMotion, thumbX]);

  const emitValueFromX = useCallback(
    (xPos: number, isEnd: boolean) => {
      const clampedX = Math.min(usableWidth, Math.max(0, xPos));
      const pct = clampedX / usableWidth;
      const raw = min + pct * (max - min);
      const stepped = Math.round(raw / step) * step;
      const finalVal = Math.min(max, Math.max(min, stepped));

      onChange(finalVal);
      if (isEnd) {
        onChangeEnd?.(finalVal);
      }
    },
    [usableWidth, min, max, step, onChange, onChangeEnd]
  );

  const pan = useMemo(
    () =>
      Gesture.Pan()
        .enabled(!disabled)
        .onBegin(() => {
          dragStartX.set(thumbX.get());
          if (!reducedMotion) {
            thumbScale.set(withTiming(1.06, { duration: 100 }));
          }
        })
        .onUpdate((e) => {
          const nextX = Math.min(usableWidth, Math.max(0, dragStartX.get() + e.translationX));
          thumbX.set(nextX);
          runOnJS(emitValueFromX)(nextX, false);
        })
        .onEnd(() => {
          if (!reducedMotion) {
            thumbScale.set(withSpring(1, animations.springConfig));
          }
          runOnJS(emitValueFromX)(thumbX.get(), true);
        }),
    [disabled, dragStartX, thumbX, thumbScale, reducedMotion, usableWidth, emitValueFromX]
  );

  const thumbAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: thumbX.value }, { scale: thumbScale.value }],
  }));

  const fillAnimatedStyle = useAnimatedStyle(() => ({
    width: thumbX.value + thumbSize / 2,
  }));

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0) setTrackWidth(w);
  };

  const stepPreset = (target: number) => {
    if (disabled) return;
    void triggerHaptic('sliderTick', haptics && hapticsEnabled);
    onChange(target);
    onChangeEnd?.(target);
  };

  const trackBg = disabled ? colors.neuDisabledBg : colors.neuTrackBg;
  const thumbBg = disabled ? colors.neuDisabledBg : colors.neuSurface;

  return (
    <View style={[styles.container, style]} testID={testID}>
      <GestureDetector gesture={pan}>
        <View
          onLayout={handleLayout}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={accessibilityLabel}
          accessibilityValue={{ min, max, now: clampedValue, text: `${clampedValue}%` }}
          onAccessibilityAction={(e) => {
            if (e.nativeEvent.actionName === 'increment') {
              stepPreset(Math.min(max, clampedValue + step));
            } else if (e.nativeEvent.actionName === 'decrement') {
              stepPreset(Math.max(min, clampedValue - step));
            }
          }}
          style={styles.sliderTouchArea}
        >
          {/* Deeply recessed groove track */}
          <View
            style={[
              styles.track,
              shadows.trackContainer,
              { backgroundColor: trackBg },
              !disabled && shadows.getSurfaceGradient(trackBg, 'pressed'),
              focused && { borderColor: colors.focusRing, borderWidth: 2 },
            ]}
          >
            <Animated.View
              style={[
                styles.activeTrack,
                { backgroundColor: disabled ? colors.neuDisabledText : colors.accent },
                !disabled && shadows.getSurfaceGradient(colors.accent, 'raised'),
                fillAnimatedStyle,
              ]}
            />
          </View>

          {/* Sculpted Level 3 raised tactile thumb */}
          <Animated.View
            style={[
              styles.thumb,
              {
                width: thumbSize,
                height: thumbSize,
                borderRadius: radii.pill,
                backgroundColor: thumbBg,
              },
              !disabled && shadows.outerShadow,
              !disabled && shadows.topLeftHighlight,
              !disabled && shadows.getSurfaceGradient(thumbBg, 'raised'),
              thumbAnimatedStyle,
            ]}
          >
            <View
              style={[
                styles.thumbDimple,
                {
                  backgroundColor: disabled ? colors.neuDisabledBg : colors.neuTrackBg,
                },
                !disabled && shadows.selectedContainer,
              ]}
            >
              <View
                style={[
                  styles.thumbCore,
                  { backgroundColor: disabled ? colors.neuDisabledText : colors.accent },
                ]}
              />
            </View>
          </Animated.View>
        </View>
      </GestureDetector>

      {showMarkers ? (
        <View style={styles.markersRow}>
          {[0, 25, 50, 75, 100].map((mark) => {
            const isActive = Math.abs(clampedValue - mark) <= 4;
            return (
              <Pressable
                key={mark}
                onPress={() => stepPreset(mark)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                disabled={disabled}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={`Set slider to ${mark} percent`}
                style={styles.markerButton}
              >
                <Text
                  style={[
                    styles.markerText,
                    {
                      color: isActive ? colors.accent : colors.textMuted,
                      fontWeight: isActive ? typography.weight.bold : typography.weight.medium,
                    },
                  ]}
                >
                  {mark}%
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  sliderTouchArea: {
    height: 46,
    justifyContent: 'center',
    position: 'relative',
  },
  track: {
    height: 14,
    borderRadius: radii.pill,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  activeTrack: {
    height: '100%',
    borderRadius: radii.pill,
  },
  thumb: {
    position: 'absolute',
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbDimple: {
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbCore: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  markersRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  markerButton: {
    minWidth: 36,
    minHeight: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerText: {
    fontSize: typography.size.xs,
    fontVariant: ['tabular-nums'],
  },
});
