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

export interface NeumorphicTabProps extends BaseNeumorphicProps {
  label: string;
  icon?: NeumorphicIconProp;
  onPress: () => void;
}

export function NeumorphicTab({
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
}: NeumorphicTabProps) {
  const { colors, getShadows, reducedMotion, hapticsEnabled } = useTheme();
  const [pressed, setPressed] = useState(false);
  const [focused, setFocused] = useState(false);
  const scale = useSharedValue(1);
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
    onPress();
  };

  const fg = disabled
    ? colors.neuDisabledText
    : selected
      ? colors.accent
      : colors.textSecondary;

  const bg = disabled
    ? colors.neuDisabledBg
    : surfaceColor ??
      (pressed
        ? colors.neuSurfacePressed
        : selected
          ? colors.neuSurfaceSelected
          : 'transparent');

  const renderedIcon =
    typeof icon === 'function' ? icon({ color: fg, size: size === 'sm' ? 14 : 16 }) : icon;

  return (
    <Animated.View style={[animatedStyle, style]}>
      <Pressable
        testID={testID}
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        disabled={!isInteractive}
        accessibilityRole="tab"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ selected, disabled: !isInteractive, busy: loading }}
        style={[
          styles.tab,
          size === 'sm' ? styles.smPad : styles.mdPad,
          {
            borderRadius,
            backgroundColor: bg,
          },
          selected && !disabled ? shadows.selectedContainer : null,
          pressed && !disabled ? shadows.pressedContainer : null,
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
                  fontSize: size === 'sm' ? typography.size.xs : typography.size.sm,
                  fontWeight: selected ? typography.weight.bold : typography.weight.semibold,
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
  tab: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  smPad: {
    minHeight: 34,
    paddingHorizontal: spacing.md,
  },
  mdPad: {
    minHeight: 38,
    paddingHorizontal: spacing.base,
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
