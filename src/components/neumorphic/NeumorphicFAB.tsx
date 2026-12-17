import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  interpolate,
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
  const [focused, setFocused] = React.useState(false);
  const pressProgress = useSharedValue(0);

  const dims = SIZE_MAP[size];
  const shadows = getShadows(elevation);
  const isInteractive = !disabled && !loading;

  const animatedStyle = useAnimatedStyle(() => {
    const p = pressProgress.value;
    return {
      transform: [
        { translateX: interpolate(p, [0, 1], [0, animations.fabPressTranslatePx]) },
        { translateY: interpolate(p, [0, 1], [0, animations.fabPressTranslatePx]) },
        { scale: interpolate(p, [0, 1], [1, animations.fabPressScale]) },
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

  const baseBg = disabled ? colors.neuDisabledBg : surfaceColor ?? colors.accent;
  const pressedBg = surfaceColor ?? colors.accentPressed;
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
            backgroundColor: baseBg,
          },
          disabled && { opacity: 0.65 },
          focused && { borderWidth: 2.5, borderColor: colors.focusRing },
        ]}
      >
        {!disabled ? (
          <>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.layer,
                { borderRadius, backgroundColor: baseBg },
                shadows.outerShadow,
                shadows.topLeftHighlight,
                shadows.getSurfaceGradient(baseBg, 'raised'),
                raisedOpacity,
              ]}
            />
            <Animated.View
              pointerEvents="none"
              style={[
                styles.layer,
                { borderRadius },
                shadows.pressedContainer,
                { backgroundColor: pressedBg },
                shadows.getSurfaceGradient(pressedBg, 'pressed'),
                recessedOpacity,
              ]}
            />
          </>
        ) : null}
        <View style={styles.content}>
          {loading ? <ActivityIndicator size="small" color={fg} /> : renderedIcon}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fab: {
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
    alignItems: 'center',
    justifyContent: 'center',
  },
});
