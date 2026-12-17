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
  const [focused, setFocused] = useState(false);
  const pressProgress = useSharedValue(0);
  const shadows = getShadows(elevation);
  const isInteractive = !disabled && !loading;

  const animatedStyle = useAnimatedStyle(() => {
    const p = pressProgress.value;
    return {
      transform: [
        { translateX: interpolate(p, [0, 1], [0, animations.pressTranslatePx * 0.75]) },
        { translateY: interpolate(p, [0, 1], [0, animations.pressTranslatePx * 0.75]) },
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
    onPress();
  };

  const fg = disabled
    ? colors.neuDisabledText
    : selected
      ? colors.accent
      : colors.textSecondary;

  const bg = disabled
    ? colors.neuDisabledBg
    : surfaceColor ?? (selected ? colors.neuSurfaceSelected : 'transparent');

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
          disabled && { opacity: 0.6 },
          focused && { borderWidth: 2, borderColor: colors.focusRing },
        ]}
      >
        {!disabled ? (
          <>
            {selected ? (
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.layer,
                  { borderRadius, backgroundColor: bg },
                  shadows.selectedContainer,
                  shadows.getSurfaceGradient(bg, 'selected'),
                  raisedOpacity,
                ]}
              />
            ) : null}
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
