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
  const pressProgress = useSharedValue(0);

  const dims = SIZE_MAP[size];
  const shadows = getShadows(elevation);
  const isInteractive = !disabled && !loading;

  const translateTarget = elevation === 3 ? animations.fabPressTranslatePx : animations.pressTranslatePx;

  const containerMotionStyle = useAnimatedStyle(() => {
    const p = pressProgress.value;
    return {
      transform: [
        { translateX: interpolate(p, [0, 1], [0, translateTarget]) },
        { translateY: interpolate(p, [0, 1], [0, translateTarget]) },
        { scale: interpolate(p, [0, 1], [1, animations.pressScale]) },
      ],
    };
  });

  const raisedLayerStyle = useAnimatedStyle(() => ({
    opacity: 1 - pressProgress.value,
  }));

  const recessedLayerStyle = useAnimatedStyle(() => ({
    opacity: pressProgress.value,
  }));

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

  const baseColor = (() => {
    if (disabled) return colors.neuDisabledBg;
    if (surfaceColor) return surfaceColor;
    if (variant === 'primary') return colors.accent;
    if (variant === 'danger') return colors.danger;
    if (variant === 'ghost') return 'transparent';
    if (selected) return colors.neuSurfaceSelected;
    return colors.neuSurface;
  })();

  const pressedColor = (() => {
    if (variant === 'primary') return colors.accentPressed;
    if (variant === 'danger') return colors.danger;
    return colors.neuSurfacePressed;
  })();

  const labelColor = (() => {
    if (disabled) return colors.neuDisabledText;
    if (variant === 'primary' || variant === 'danger') return colors.accentText;
    if (selected) return colors.accent;
    return colors.textPrimary;
  })();

  const renderedIcon =
    typeof icon === 'function' ? icon({ color: labelColor, size: dims.iconSize }) : icon;

  const isGhostIdle = variant === 'ghost' && !pressed && !selected;

  return (
    <Animated.View
      style={[
        containerMotionStyle,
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
            backgroundColor: isGhostIdle ? 'transparent' : baseColor,
          },
          disabled && { opacity: 0.65, borderWidth: 1, borderColor: colors.borderSubtle },
          focused && { borderWidth: 2, borderColor: colors.focusRing },
        ]}
      >
        {/* Raised / Selected Base Surface Layer */}
        {!disabled && !isGhostIdle ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.surfaceLayer,
              {
                borderRadius,
                backgroundColor: baseColor,
              },
              selected
                ? [shadows.selectedContainer, shadows.getSurfaceGradient(baseColor, 'selected')]
                : [
                    shadows.outerShadow,
                    shadows.topLeftHighlight,
                    shadows.getSurfaceGradient(baseColor, 'raised'),
                  ],
              raisedLayerStyle,
            ]}
          />
        ) : null}

        {/* Recessed / Pressed Inset Layer (crossfades smoothly in on press) */}
        {!disabled && variant !== 'ghost' ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.surfaceLayer,
              {
                borderRadius,
              },
              shadows.pressedContainer,
              { backgroundColor: pressedColor },
              shadows.getSurfaceGradient(pressedColor, 'pressed'),
              recessedLayerStyle,
            ]}
          />
        ) : null}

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
  surfaceLayer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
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
    zIndex: 2,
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
