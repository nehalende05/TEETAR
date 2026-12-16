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
  const thumbSize = 28;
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
            thumbScale.set(withTiming(1.08, { duration: 100 }));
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
          {/* Recessed groove track */}
          <View
            style={[
              styles.track,
              {
                backgroundColor: disabled ? colors.neuDisabledBg : colors.neuTrackBg,
                borderTopWidth: 1.5,
                borderLeftWidth: 1.5,
                borderTopColor: colors.neuInsetShadow,
                borderLeftColor: colors.neuInsetShadow,
                borderBottomWidth: 1,
                borderRightWidth: 1,
                borderBottomColor: colors.neuInsetHighlight,
                borderRightColor: colors.neuInsetHighlight,
              },
              focused && { borderColor: colors.focusRing, borderWidth: 2 },
            ]}
          >
            <Animated.View
              style={[
                styles.activeTrack,
                { backgroundColor: disabled ? colors.neuDisabledText : colors.accent },
                fillAnimatedStyle,
              ]}
            />
          </View>

          {/* Raised tactile thumb */}
          <Animated.View
            style={[
              styles.thumb,
              {
                width: thumbSize,
                height: thumbSize,
                borderRadius: radii.pill,
                backgroundColor: disabled ? colors.neuDisabledBg : colors.neuSurface,
              },
              !disabled && shadows.outerShadow,
              !disabled && shadows.topLeftHighlight,
              thumbAnimatedStyle,
            ]}
          >
            <View
              style={[
                styles.thumbCore,
                { backgroundColor: disabled ? colors.neuDisabledText : colors.accent },
              ]}
            />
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
    height: 44,
    justifyContent: 'center',
    position: 'relative',
  },
  track: {
    height: 12,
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
  thumbCore: {
    width: 10,
    height: 10,
    borderRadius: 5,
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
