import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { NeumorphicButton, NeumorphicChip } from '@/components/neumorphic';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ALL_INTERESTS } from '@/demo/seedProfiles';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function DigestPreferencesScreen() {
  const { colors } = useTheme();
  const digestPreferences = useTeetarStore((s) => s.digestPreferences);
  const updateDigestPreferences = useTeetarStore((s) => s.updateDigestPreferences);

  const toggleTopic = (topic: string) => {
    const has = digestPreferences.includedTopics.includes(topic);
    updateDigestPreferences({
      includedTopics: has
        ? digestPreferences.includedTopics.filter((t) => t !== topic)
        : [...digestPreferences.includedTopics, topic],
    });
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Digest Preferences" subtitle="Configure schedule and topics" />
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={[styles.label, { color: colors.textPrimary }]}>Delivery schedule</Text>
        <View style={styles.chips}>
          {(['morning', 'evening', 'both', 'disabled'] as const).map((s) => (
            <NeumorphicChip
              key={s}
              size="sm"
              label={s.charAt(0).toUpperCase() + s.slice(1)}
              selected={digestPreferences.schedule === s}
              onPress={() => updateDigestPreferences({ schedule: s })}
            />
          ))}
        </View>

        <Text style={[styles.label, { color: colors.textPrimary }]}>Items per digest</Text>
        <View style={styles.chips}>
          {[3, 5, 8, 12].map((count) => (
            <NeumorphicChip
              key={count}
              size="sm"
              label={`${count} items`}
              selected={digestPreferences.itemCount === count}
              onPress={() => updateDigestPreferences({ itemCount: count })}
            />
          ))}
        </View>

        <Text style={[styles.label, { color: colors.textPrimary }]}>Preferred delivery time</Text>
        <View style={styles.chips}>
          {['07:30', '08:00', '18:30', '20:00'].map((t) => (
            <NeumorphicChip
              key={t}
              size="sm"
              label={t}
              selected={digestPreferences.preferredTime === t}
              onPress={() => updateDigestPreferences({ preferredTime: t })}
            />
          ))}
        </View>

        <Text style={[styles.label, { color: colors.textPrimary }]}>Included topics</Text>
        <View style={styles.chips}>
          {ALL_INTERESTS.map((topic) => (
            <NeumorphicChip
              key={topic}
              size="sm"
              label={topic}
              selected={digestPreferences.includedTopics.includes(topic)}
              onPress={() => toggleTopic(topic)}
            />
          ))}
        </View>

        <NeumorphicButton
          label="Save & return"
          variant="primary"
          fullWidth
          onPress={() => router.back()}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { padding: spacing.base, gap: spacing.md },
  label: { fontSize: typography.size.sm, fontWeight: typography.weight.bold, marginTop: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
