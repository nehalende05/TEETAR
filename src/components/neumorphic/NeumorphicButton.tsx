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

export interface NeumorphicButtonProps extends BaseNeumorphicProps {
  label: string;
  icon?: NeumorphicIconProp;
  iconPosition?: 'left' | 'right';
  variant?: 'neutral' | 'primary' | 'danger' | 'ghost';
  fullWidth?: boolean;
  onPress?: () => void;
}

const SIZE_MAP = {
  sm: { minHeight: 36, paddingHorizontal: spacing.md, fontSize: typography.size.sm, iconSize: 15 },
  md: { minHeight: 44, paddingHorizontal: spacing.base, fontSize: typography.size.base, iconSize: 17 },
  lg: { minHeight: 50, paddingHorizontal: spacing.lg, fontSize: typography.size.md, iconSize: 19 },
} as const;

export function NeumorphicButton({
  label,
  icon,
  iconPosition = 'left',
  variant = 'neutral',
  size = 'md',
  elevation = 2,
  borderRadius = radii.pill,
  surfaceColor,
  selected = false,
  disabled = false,
  loading = false,
  animatePress = true,
  haptics = true,
  fullWidth = false,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
  onPress,
}: NeumorphicButtonProps) {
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

  const resolvedBg = (() => {
    if (disabled) return colors.neuDisabledBg;
    if (surfaceColor) return surfaceColor;
    if (variant === 'primary') return pressed ? colors.accentPressed : colors.accent;
    if (variant === 'danger') return colors.danger;
    if (variant === 'ghost') return pressed ? colors.neuSurfacePressed : 'transparent';
    if (pressed) return colors.neuSurfacePressed;
    if (selected) return colors.neuSurfaceSelected;
    return colors.neuSurface;
  })();

  const labelColor = (() => {
    if (disabled) return colors.neuDisabledText;
    if (variant === 'primary' || variant === 'danger') return colors.accentText;
    if (selected) return colors.accent;
    return colors.textPrimary;
  })();

  const surfaceStateStyle = (() => {
    if (variant === 'ghost' && !pressed && !selected) return null;
    if (disabled) return { opacity: 0.65, borderWidth: 1, borderColor: colors.borderSubtle };
    if (pressed) return shadows.pressedContainer;
    if (selected) return shadows.selectedContainer;
    return [shadows.outerShadow, shadows.topLeftHighlight];
  })();

  const renderedIcon =
    typeof icon === 'function' ? icon({ color: labelColor, size: dims.iconSize }) : icon;

  return (
    <Animated.View
      style={[
        animatedStyle,
        fullWidth ? styles.fullWidth : styles.selfStart,
        style,
      ]}
    >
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
          styles.button,
          {
            minHeight: dims.minHeight,
            paddingHorizontal: dims.paddingHorizontal,
            borderRadius,
            backgroundColor: resolvedBg,
          },
          surfaceStateStyle,
          focused && { borderWidth: 2, borderColor: colors.focusRing },
        ]}
      >
        <View style={[styles.contentRow, loading && styles.hiddenContent]}>
          {renderedIcon && iconPosition === 'left' ? (
            <View style={styles.iconLeft}>{renderedIcon}</View>
          ) : null}
          <Text
            numberOfLines={1}
            style={[
              styles.label,
              {
                color: labelColor,
                fontSize: dims.fontSize,
                fontWeight: selected ? typography.weight.bold : typography.weight.semibold,
              },
            ]}
          >
            {label}
          </Text>
          {renderedIcon && iconPosition === 'right' ? (
            <View style={styles.iconRight}>{renderedIcon}</View>
          ) : null}
        </View>
        {loading ? (
          <View style={styles.loaderOverlay}>
            <ActivityIndicator size="small" color={labelColor} />
          </View>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fullWidth: { width: '100%' },
  selfStart: { alignSelf: 'flex-start' },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hiddenContent: {
    opacity: 0,
  },
  loaderOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    letterSpacing: 0.1,
  },
  iconLeft: {
    marginRight: spacing.xs + 2,
  },
  iconRight: {
    marginLeft: spacing.xs + 2,
  },
});
