import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useTheme } from '@/theme/ThemeProvider';
import { animations } from '@/theme/animations';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { triggerHaptic } from '@/utils/haptics';
import { BaseNeumorphicProps } from './types';

export interface NeumorphicToggleProps extends Omit<BaseNeumorphicProps, 'selected'> {
  value: boolean;
  onValueChange: (nextValue: boolean) => void;
  label?: string;
  description?: string;
}

const TRACK_SIZES = {
  sm: { width: 46, height: 26, thumb: 20, pad: 3 },
  md: { width: 54, height: 30, thumb: 24, pad: 3 },
  lg: { width: 62, height: 34, thumb: 28, pad: 3 },
} as const;

export function NeumorphicToggle({
  value,
  onValueChange,
  label,
  description,
  size = 'md',
  elevation = 2,
  disabled = false,
  loading = false,
  animatePress = true,
  haptics = true,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
}: NeumorphicToggleProps) {
  const { colors, getShadows, reducedMotion, hapticsEnabled } = useTheme();
  const [focused, setFocused] = useState(false);
  const dims = TRACK_SIZES[size];
  const maxTravel = dims.width - dims.thumb - dims.pad * 2;
  const translateX = useSharedValue(value ? maxTravel : 0);
  const shadows = getShadows(elevation);

  useEffect(() => {
    if (reducedMotion || !animatePress) {
      translateX.set(value ? maxTravel : 0);
    } else {
      translateX.set(withSpring(value ? maxTravel : 0, animations.springConfig));
    }
  }, [value, maxTravel, reducedMotion, animatePress, translateX]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const handleToggle = () => {
    if (disabled || loading) return;
    void triggerHaptic('toggle', haptics && hapticsEnabled);
    onValueChange(!value);
  };

  const switchControl = (
    <Pressable
      testID={testID}
      onPress={handleToggle}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      disabled={disabled || loading}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel ?? label ?? 'Toggle'}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ checked: value, disabled: disabled || loading, busy: loading }}
      hitSlop={6}
      style={[
        styles.track,
        {
          width: dims.width,
          height: dims.height,
          borderRadius: radii.pill,
          padding: dims.pad,
          backgroundColor: disabled
            ? colors.neuDisabledBg
            : value
              ? colors.accentSoft
              : colors.neuTrackBg,
          borderTopWidth: 1.5,
          borderLeftWidth: 1.5,
          borderTopColor: colors.neuInsetShadow,
          borderLeftColor: colors.neuInsetShadow,
          borderBottomWidth: 1,
          borderRightWidth: 1,
          borderBottomColor: colors.neuInsetHighlight,
          borderRightColor: colors.neuInsetHighlight,
        },
        focused && { borderWidth: 2, borderColor: colors.focusRing },
        disabled && { opacity: 0.6 },
      ]}
    >
      <Animated.View
        style={[
          styles.thumb,
          {
            width: dims.thumb,
            height: dims.thumb,
            borderRadius: radii.pill,
            backgroundColor: disabled
              ? colors.neuDisabledText
              : value
                ? colors.accent
                : colors.neuSurface,
          },
          !disabled && shadows.outerShadow,
          !disabled && !value && shadows.topLeftHighlight,
          thumbStyle,
        ]}
      >
        {loading ? (
          <ActivityIndicator size="small" color={value ? colors.accentText : colors.textSecondary} />
        ) : (
          <View
            style={[
              styles.thumbPip,
              {
                backgroundColor: value ? colors.accentText : colors.textMuted,
                opacity: value ? 0.9 : 0.4,
              },
            ]}
          />
        )}
      </Animated.View>
    </Pressable>
  );

  if (!label) {
    return <View style={style}>{switchControl}</View>;
  }

  return (
    <Pressable
      onPress={handleToggle}
      disabled={disabled || loading}
      style={[styles.labeledRow, style]}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ checked: value, disabled: disabled || loading }}
    >
      <View style={styles.textWrap}>
        <Text
          style={[
            styles.labelText,
            { color: disabled ? colors.neuDisabledText : colors.textPrimary },
          ]}
        >
          {label}
        </Text>
        {description ? (
          <Text style={[styles.descText, { color: colors.textSecondary }]}>{description}</Text>
        ) : null}
      </View>
      {switchControl}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    justifyContent: 'center',
  },
  thumb: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbPip: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  labeledRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    minHeight: 48,
  },
  textWrap: {
    flex: 1,
  },
  labelText: {
    fontSize: typography.size.base,
    fontWeight: typography.weight.medium,
  },
  descText: {
    fontSize: typography.size.xs,
    lineHeight: typography.lineHeight.xs,
    marginTop: 2,
  },
});
