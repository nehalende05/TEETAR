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

export interface NeumorphicIconButtonProps extends BaseNeumorphicProps {
  icon: NeumorphicIconProp;
  label?: string; // Optional compact counter (e.g. like/reply counts)
  activeColor?: string;
  onPress?: () => void;
}

const SIZE_MAP = {
  sm: { boxSize: 34, iconSize: 16, hitSlop: 6 },
  md: { boxSize: 44, iconSize: 19, hitSlop: 4 },
  lg: { boxSize: 50, iconSize: 22, hitSlop: 4 },
} as const;

export function NeumorphicIconButton({
  icon,
  label,
  activeColor,
  size = 'md',
  elevation = 1,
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
}: NeumorphicIconButtonProps) {
  const { colors, getShadows, reducedMotion, hapticsEnabled } = useTheme();
  const [pressed, setPressed] = useState(false);
  const [focused, setFocused] = useState(false);
  const pressProgress = useSharedValue(0);

  const dims = SIZE_MAP[size];
  const shadows = getShadows(elevation);
  const isInteractive = !disabled && !loading;

  const translateTarget = elevation >= 2 ? animations.pressTranslatePx : animations.pressTranslatePx * 0.65;

  const animatedStyle = useAnimatedStyle(() => {
    const p = pressProgress.value;
    return {
      transform: [
        { translateX: interpolate(p, [0, 1], [0, translateTarget]) },
        { translateY: interpolate(p, [0, 1], [0, translateTarget]) },
        { scale: interpolate(p, [0, 1], [1, animations.pressScale]) },
      ],
    };
  });

  const handlePressIn = () => {
    if (!isInteractive) return;
    setPressed(true);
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
    setPressed(false);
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

  const tintColor = disabled
    ? colors.neuDisabledText
    : selected
      ? activeColor ?? colors.accent
      : colors.textSecondary;

  const bg = disabled
    ? colors.neuDisabledBg
    : surfaceColor ??
      (pressed
        ? colors.neuSurfacePressed
        : selected
          ? colors.neuSurfaceSelected
          : colors.neuSurface);

  const renderedIcon =
    typeof icon === 'function' ? icon({ color: tintColor, size: dims.iconSize }) : icon;

  return (
    <Animated.View style={[animatedStyle, styles.row, style]}>
      <Pressable
        testID={testID}
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        disabled={!isInteractive}
        hitSlop={dims.hitSlop}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label ?? 'Action button'}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled: !isInteractive, selected, busy: loading }}
        style={[
          styles.pressable,
          label ? styles.withLabel : { width: dims.boxSize, height: dims.boxSize },
          {
            minHeight: dims.boxSize,
            borderRadius,
            backgroundColor: bg,
          },
          disabled
            ? { opacity: 0.6 }
            : pressed
              ? [shadows.pressedContainer, shadows.getSurfaceGradient(bg, 'pressed')]
              : selected
                ? [shadows.selectedContainer, shadows.getSurfaceGradient(bg, 'selected')]
                : [
                    shadows.outerShadow,
                    shadows.topLeftHighlight,
                    shadows.getSurfaceGradient(bg, 'raised'),
                  ],
          focused && { borderWidth: 2, borderColor: colors.focusRing },
        ]}
      >
        {loading ? (
          <ActivityIndicator size="small" color={tintColor} />
        ) : (
          <View style={styles.innerRow}>
            {renderedIcon}
            {label !== undefined && label !== '' ? (
              <Text
                style={[
                  styles.counterText,
                  {
                    color: tintColor,
                    fontVariant: ['tabular-nums'],
                    fontWeight: selected ? typography.weight.bold : typography.weight.medium,
                  },
                ]}
              >
                {label}
              </Text>
            ) : null}
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pressable: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  withLabel: {
    paddingHorizontal: spacing.sm + 2,
  },
  innerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  counterText: {
    fontSize: typography.size.xs,
  },
});
