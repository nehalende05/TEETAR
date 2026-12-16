import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { NeumorphicChip, NeumorphicToggle } from '@/components/neumorphic';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function DisplayPreferencesScreen() {
  const { colors } = useTheme();
  const display = useTeetarStore((s) => s.display);
  const updateDisplay = useTeetarStore((s) => s.updateDisplay);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Display Preferences"
        subtitle="Theme, accessibility, media playback & Soft UI controls"
      />
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={[styles.label, { color: colors.textPrimary }]}>Appearance</Text>
        <View style={styles.chips}>
          {(['system', 'light', 'dark'] as const).map((mode) => (
            <NeumorphicChip
              key={mode}
              label={mode.charAt(0).toUpperCase() + mode.slice(1)}
              selected={display.appearance === mode}
              onPress={() => updateDisplay({ appearance: mode })}
            />
          ))}
        </View>

        <NeumorphicToggle
          label="High-contrast mode"
          description="Increases border, text, and focus-ring contrast for readability"
          value={display.highContrast}
          onValueChange={(v) => updateDisplay({ highContrast: v })}
        />

        <NeumorphicToggle
          label="Reduced motion"
          description="Disables spring scale transitions (also honours OS Reduced Motion)"
          value={display.reducedMotionOverride}
          onValueChange={(v) => updateDisplay({ reducedMotionOverride: v })}
        />

        <NeumorphicToggle
          label="Neumorphic Soft UI buttons"
          description="Global switch to reduce or disable Soft UI styling for future rebranding"
          value={display.neumorphismEnabled}
          onValueChange={(v) => updateDisplay({ neumorphismEnabled: v })}
        />

        <NeumorphicToggle
          label="Tactile haptic feedback"
          description="Light vibration on meaningful button presses, toggles, and slider ticks"
          value={display.hapticsEnabled}
          onValueChange={(v) => updateDisplay({ hapticsEnabled: v })}
        />

        <NeumorphicToggle
          label="Video autoplay"
          description="Disabled by default to prevent distracting motion and bandwidth use"
          value={display.videoAutoplay}
          onValueChange={(v) => updateDisplay({ videoAutoplay: v })}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { padding: spacing.base, gap: spacing.md },
  label: { fontSize: typography.size.sm, fontWeight: typography.weight.bold },
  chips: { flexDirection: 'row', gap: spacing.sm },
});
