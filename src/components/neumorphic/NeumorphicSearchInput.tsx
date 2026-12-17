import React, { useState } from 'react';
import { Pressable, StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { Search, X } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { BaseNeumorphicProps } from './types';

export interface NeumorphicSearchInputProps
  extends Omit<BaseNeumorphicProps, 'selected' | 'loading' | 'animatePress'> {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onSubmitEditing?: TextInputProps['onSubmitEditing'];
  onClear?: () => void;
  autoFocus?: boolean;
}

export function NeumorphicSearchInput({
  value,
  onChangeText,
  placeholder = 'Search Teetar',
  onSubmitEditing,
  onClear,
  autoFocus = false,
  size = 'md',
  elevation = 2,
  borderRadius = radii.pill,
  surfaceColor,
  disabled = false,
  accessibilityLabel = 'Search input',
  style,
  testID,
}: NeumorphicSearchInputProps) {
  const { colors, getShadows } = useTheme();
  const [focused, setFocused] = useState(false);
  const shadows = getShadows(elevation);
  const minHeight = size === 'sm' ? 38 : size === 'lg' ? 48 : 44;
  const bg = disabled ? colors.neuDisabledBg : surfaceColor ?? colors.neuTrackBg;

  return (
    <View
      style={[
        styles.container,
        shadows.trackContainer,
        {
          minHeight,
          borderRadius,
          backgroundColor: bg,
        },
        !disabled && shadows.getSurfaceGradient(bg, 'pressed'),
        focused && { borderWidth: 1.5, borderColor: colors.focusRing },
        disabled && { opacity: 0.6 },
        style,
      ]}
    >
      <Search size={18} color={focused ? colors.accent : colors.textMuted} style={styles.searchIcon} />
      <TextInput
        testID={testID}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        editable={!disabled}
        autoFocus={autoFocus}
        returnKeyType="search"
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={accessibilityLabel}
        style={[
          styles.input,
          {
            color: colors.textPrimary,
            fontSize: typography.size.base,
          },
        ]}
      />
      {value.length > 0 && !disabled ? (
        <Pressable
          onPress={() => {
            onChangeText('');
            onClear?.();
          }}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          style={styles.clearButton}
        >
          <X size={16} color={colors.textSecondary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    flex: 1,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    paddingVertical: spacing.xs + 2,
  },
  clearButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
