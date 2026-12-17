import { router } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { NeumorphicButton, NeumorphicChip } from '@/components/neumorphic';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { ContentFilterAction } from '@/types';

const DEFAULT_CATEGORIES = [
  'politics',
  'sports',
  'celebrity',
  'entertainment',
  'crypto',
  'explicit',
  'violence',
  'spoilers',
  'promotional',
  'memes',
];

const ACTIONS: { key: ContentFilterAction; label: string }[] = [
  { key: 'show', label: 'Show' },
  { key: 'less', label: 'Show less' },
  { key: 'blur', label: 'Blur' },
  { key: 'hide', label: 'Hide' },
];

export default function ContentPreferencesScreen() {
  const { colors, getShadows } = useTheme();
  const inputTrack = getShadows(2).trackContainer;
  const contentFilters = useTeetarStore((s) => s.contentFilters);
  const setContentFilter = useTeetarStore((s) => s.setContentFilter);
  const [customTopic, setCustomTopic] = useState('');

  const allCategories = Array.from(
    new Set([...DEFAULT_CATEGORIES, ...Object.keys(contentFilters)])
  );

  const addCustom = () => {
    const clean = customTopic.trim().toLowerCase();
    if (!clean) return;
    setContentFilter(clean, 'less');
    setCustomTopic('');
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Content Preferences"
        subtitle="Uses explicit tags & transparent rules (uncertainty shown if untagged)"
        rightSlot={
          <NeumorphicButton
            label="Muted words"
            size="sm"
            onPress={() => router.push('/safety/muted-keywords')}
          />
        }
      />
      <ScrollView contentContainerStyle={styles.body}>
        <View style={[styles.card, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Add user-defined topic filter
          </Text>
          <View style={styles.customRow}>
            <TextInput
              value={customTopic}
              onChangeText={setCustomTopic}
              placeholder="e.g. celebrity gossip, spoilers"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                inputTrack,
                { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
              ]}
            />
            <NeumorphicButton
              label="Add"
              variant="primary"
              size="sm"
              disabled={!customTopic.trim()}
              onPress={addCustom}
            />
          </View>
        </View>

        {allCategories.map((cat) => {
          const active = contentFilters[cat] ?? 'show';
          return (
            <View
              key={cat}
              style={[styles.catRow, { borderBottomColor: colors.borderSubtle }]}
            >
              <Text style={[styles.catTitle, { color: colors.textPrimary }]}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </Text>
              <View style={styles.chips}>
                {ACTIONS.map((act) => (
                  <NeumorphicChip
                    key={act.key}
                    size="sm"
                    label={act.label}
                    selected={active === act.key}
                    onPress={() => setContentFilter(cat, act.key)}
                  />
                ))}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { padding: spacing.base, gap: spacing.md, paddingBottom: spacing['2xl'] },
  card: { padding: spacing.md, borderRadius: radii.lg, borderWidth: 1, gap: spacing.sm },
  sectionTitle: { fontSize: typography.size.sm, fontWeight: typography.weight.bold },
  customRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  input: {
    flex: 1,
    minHeight: 42,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: typography.size.base,
  },
  catRow: {
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: spacing.xs + 2,
  },
  catTitle: { fontSize: typography.size.base, fontWeight: typography.weight.bold },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs + 2 },
});
