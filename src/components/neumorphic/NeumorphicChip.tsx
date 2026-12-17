import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  interpolate,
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
import { BaseNeumorphicProps, NeumorphicIconProp } from './types';

export interface NeumorphicChipProps extends BaseNeumorphicProps {
  label: string;
  icon?: NeumorphicIconProp;
  onPress?: () => void;
}

const SIZE_MAP = {
  sm: { minHeight: 32, paddingHorizontal: spacing.sm + 2, fontSize: typography.size.xs, iconSize: 13 },
  md: { minHeight: 38, paddingHorizontal: spacing.md, fontSize: typography.size.sm, iconSize: 15 },
  lg: { minHeight: 44, paddingHorizontal: spacing.base, fontSize: typography.size.base, iconSize: 17 },
} as const;

export function NeumorphicChip({
  label,
  icon,
  size = 'md',
  elevation = 2,
  borderRadius = radii.pill,
  surfaceColor,
  selected = false,
  disabled = false,
  loading = false,
  animatePress = true,
  haptics = true,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
  onPress,
}: NeumorphicChipProps) {
  const { colors, getShadows, reducedMotion, hapticsEnabled } = useTheme();
  const [focused, setFocused] = useState(false);
  const pressProgress = useSharedValue(0);

  const dims = SIZE_MAP[size];
  const shadows = getShadows(elevation);
  const isInteractive = !disabled && !loading;

  const animatedStyle = useAnimatedStyle(() => {
    const p = pressProgress.value;
    return {
      transform: [
        { translateX: interpolate(p, [0, 1], [0, animations.pressTranslatePx]) },
        { translateY: interpolate(p, [0, 1], [0, animations.pressTranslatePx]) },
        { scale: interpolate(p, [0, 1], [1, animations.pressScale]) },
      ],
    };
  });

  const raisedOpacity = useAnimatedStyle(() => ({
    opacity: 1 - pressProgress.value,
  }));

  const recessedOpacity = useAnimatedStyle(() => ({
    opacity: pressProgress.value,
  }));

  const handlePressIn = () => {
    if (!isInteractive) return;
    if (animatePress && !reducedMotion) {
      pressProgress.set(
        withTiming(1, {
          duration: animations.pressDurationMs,
          easing: animations.easingOut,
        })
      );
    } else {
      pressProgress.set(1);
    }
  };

  const handlePressOut = () => {
    if (animatePress && !reducedMotion) {
      pressProgress.set(withSpring(0, animations.springConfig));
    } else {
      pressProgress.set(0);
    }
  };

  const handlePress = () => {
    if (!isInteractive) return;
    void triggerHaptic('tap', haptics && hapticsEnabled);
    onPress?.();
  };

  const fg = disabled
    ? colors.neuDisabledText
    : selected
      ? colors.accent
      : colors.textPrimary;

  const baseBg = disabled
    ? colors.neuDisabledBg
    : surfaceColor ?? (selected ? colors.neuSurfaceSelected : colors.neuSurface);

  const renderedIcon =
    typeof icon === 'function' ? icon({ color: fg, size: dims.iconSize }) : icon;

  return (
    <Animated.View style={[animatedStyle, styles.wrap, style]}>
      <Pressable
        testID={testID}
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        disabled={!isInteractive}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled: !isInteractive, selected, busy: loading }}
        style={[
          styles.chip,
          {
            minHeight: dims.minHeight,
            paddingHorizontal: dims.paddingHorizontal,
            borderRadius,
            backgroundColor: baseBg,
          },
          disabled && { opacity: 0.6 },
          focused && { borderWidth: 2, borderColor: colors.focusRing },
        ]}
      >
        {!disabled ? (
          <>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.layer,
                { borderRadius, backgroundColor: baseBg },
                selected
                  ? [
                      shadows.selectedContainer,
                      { borderColor: colors.accent },
                      shadows.getSurfaceGradient(baseBg, 'selected'),
                    ]
                  : [
                      shadows.outerShadow,
                      shadows.topLeftHighlight,
                      shadows.getSurfaceGradient(baseBg, 'raised'),
                    ],
                raisedOpacity,
              ]}
            />
            <Animated.View
              pointerEvents="none"
              style={[
                styles.layer,
                { borderRadius },
                shadows.pressedContainer,
                shadows.getSurfaceGradient(colors.neuSurfacePressed, 'pressed'),
                recessedOpacity,
              ]}
            />
          </>
        ) : null}

        {loading ? (
          <ActivityIndicator size="small" color={fg} style={styles.content} />
        ) : (
          <View style={[styles.row, styles.content]}>
            {renderedIcon ? <View style={styles.icon}>{renderedIcon}</View> : null}
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                {
                  color: fg,
                  fontSize: dims.fontSize,
                  fontWeight: selected ? typography.weight.bold : typography.weight.medium,
                },
              ]}
            >
              {label}
            </Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'flex-start',
  },
  chip: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  layer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  content: {
    zIndex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: spacing.xs + 1,
  },
  label: {
    letterSpacing: 0.1,
  },
});
