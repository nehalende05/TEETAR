import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { NeumorphicButton, NeumorphicChip, NeumorphicToggle } from '@/components/neumorphic';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function PrivacySettingsScreen() {
  const { colors } = useTheme();
  const safety = useTeetarStore((s) => s.safetySettings);
  const updateSafety = useTeetarStore((s) => s.updateSafetySettings);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Privacy Settings" subtitle="Control reachability & tagging" />
      <ScrollView contentContainerStyle={styles.body}>
        <NeumorphicToggle
          label="Discoverable by email or phone"
          value={safety.discoverableByContact}
          onValueChange={(v) => updateSafety({ discoverableByContact: v })}
        />

        <Text style={[styles.label, { color: colors.textPrimary }]}>Media tagging permissions</Text>
        <View style={styles.chips}>
          {(['everyone', 'following', 'none'] as const).map((opt) => (
            <NeumorphicChip
              key={opt}
              size="sm"
              label={opt}
              selected={safety.mediaTagPermission === opt}
              onPress={() => updateSafety({ mediaTagPermission: opt })}
            />
          ))}
        </View>

        <Text style={[styles.label, { color: colors.textPrimary }]}>Group chat add permissions</Text>
        <View style={styles.chips}>
          {(['everyone', 'following', 'none'] as const).map((opt) => (
            <NeumorphicChip
              key={opt}
              size="sm"
              label={opt}
              selected={safety.groupAddPermission === opt}
              onPress={() => updateSafety({ groupAddPermission: opt })}
            />
          ))}
        </View>

        <NeumorphicButton
          label="Open Full Safety Centre"
          variant="primary"
          fullWidth
          onPress={() => router.push('/safety')}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { padding: spacing.base, gap: spacing.md },
  label: { fontSize: typography.size.sm, fontWeight: typography.weight.bold },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
