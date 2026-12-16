import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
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
  const [pressed, setPressed] = useState(false);
  const [focused, setFocused] = useState(false);
  const scale = useSharedValue(1);

  const dims = SIZE_MAP[size];
  const shadows = getShadows(elevation);
  const isInteractive = !disabled && !loading;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!isInteractive) return;
    setPressed(true);
    if (animatePress && !reducedMotion) {
      scale.set(
        withTiming(animations.pressScale, {
          duration: animations.pressDurationMs,
          easing: animations.easingOut,
        })
      );
    }
  };

  const handlePressOut = () => {
    setPressed(false);
    if (animatePress && !reducedMotion) {
      scale.set(withSpring(1, animations.springConfig));
    } else {
      scale.set(1);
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

  const bg = disabled
    ? colors.neuDisabledBg
    : surfaceColor ??
      (pressed
        ? colors.neuSurfacePressed
        : selected
          ? colors.neuSurfaceSelected
          : colors.neuSurface);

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
            backgroundColor: bg,
          },
          disabled
            ? { opacity: 0.6 }
            : pressed
              ? shadows.pressedContainer
              : selected
                ? [shadows.selectedContainer, { borderColor: colors.accent }]
                : [shadows.outerShadow, shadows.topLeftHighlight],
          focused && { borderWidth: 2, borderColor: colors.focusRing },
        ]}
      >
        {loading ? (
          <ActivityIndicator size="small" color={fg} />
        ) : (
          <View style={styles.row}>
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
