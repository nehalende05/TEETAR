import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '@/theme/ThemeProvider';
import { animations } from '@/theme/animations';
import { layout, radii } from '@/theme/spacing';
import { triggerHaptic } from '@/utils/haptics';
import { BaseNeumorphicProps, NeumorphicIconProp } from './types';

export interface NeumorphicFABProps extends BaseNeumorphicProps {
  icon: NeumorphicIconProp;
  onPress: () => void;
}

const SIZE_MAP = {
  sm: { size: 48, iconSize: 20 },
  md: { size: layout.fabSize, iconSize: 24 },
  lg: { size: 62, iconSize: 26 },
} as const;

export function NeumorphicFAB({
  icon,
  size = 'md',
  elevation = 3,
  borderRadius = radii.pill,
  surfaceColor,
  disabled = false,
  loading = false,
  animatePress = true,
  haptics = true,
  accessibilityLabel = 'Create new post',
  accessibilityHint,
  style,
  testID,
  onPress,
}: NeumorphicFABProps) {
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
        withTiming(animations.fabPressScale, {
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

  const bg = disabled
    ? colors.neuDisabledBg
    : surfaceColor ?? (pressed ? colors.accentPressed : colors.accent);

  const fg = disabled ? colors.neuDisabledText : colors.accentText;
  const renderedIcon =
    typeof icon === 'function' ? icon({ color: fg, size: dims.iconSize }) : icon;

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
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled: !isInteractive, busy: loading }}
        style={[
          styles.fab,
          {
            width: dims.size,
            height: dims.size,
            borderRadius,
            backgroundColor: bg,
          },
          disabled
            ? { opacity: 0.65 }
            : pressed
              ? shadows.pressedContainer
              : shadows.outerShadow,
          focused && { borderWidth: 2.5, borderColor: colors.focusRing },
        ]}
      >
        {loading ? <ActivityIndicator size="small" color={fg} /> : renderedIcon}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fab: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
