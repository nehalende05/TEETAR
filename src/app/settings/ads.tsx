import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { NeumorphicChip } from '@/components/neumorphic';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

const AD_CATEGORIES = ['Technology', 'Design', 'Education', 'Science', 'Local communities', 'Business'];

export default function AdPreferencesScreen() {
  const { colors } = useTheme();
  const adPrefs = useTeetarStore((s) => s.adPreferences);
  const updateAdPreferences = useTeetarStore((s) => s.updateAdPreferences);

  const toggleCategory = (cat: string) => {
    const has = adPrefs.allowedCategories.includes(cat);
    updateAdPreferences({
      allowedCategories: has
        ? adPrefs.allowedCategories.filter((c) => c !== cat)
        : [...adPrefs.allowedCategories, cat],
    });
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Advertisement Preferences"
        subtitle="Transparent demo ads · Never inside DMs or external X feeds"
      />
      <ScrollView contentContainerStyle={styles.body}>
        <View style={[styles.card, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Teetar Ad Policy</Text>
          <Text style={[styles.cardDesc, { color: colors.textSecondary }]}>
            • Ads are always clearly labelled Sponsored.{'\n'}
            • No full-screen ads, no autoplay video ads, no ads in private DMs.{'\n'}
            • Essential safety controls, feed preferences, and creator analytics stay free.
          </Text>
        </View>

        <Text style={[styles.label, { color: colors.textPrimary }]}>Demo ad frequency</Text>
        <View style={styles.chips}>
          {(
            [
              ['off', 'Off'],
              ['minimal', 'Minimal (1 per 15 posts)'],
              ['moderate', 'Moderate (1 per 8 posts)'],
            ] as const
          ).map(([freq, label]) => (
            <NeumorphicChip
              key={freq}
              size="sm"
              label={label}
              selected={adPrefs.frequency === freq}
              onPress={() => updateAdPreferences({ frequency: freq })}
            />
          ))}
        </View>

        <Text style={[styles.label, { color: colors.textPrimary }]}>Allowed demo categories</Text>
        <View style={styles.chips}>
          {AD_CATEGORIES.map((cat) => (
            <NeumorphicChip
              key={cat}
              size="sm"
              label={cat}
              selected={adPrefs.allowedCategories.includes(cat)}
              onPress={() => toggleCategory(cat)}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { padding: spacing.base, gap: spacing.md },
  card: { padding: spacing.base, borderRadius: radii.lg, borderWidth: 1, gap: spacing.xs },
  cardTitle: { fontSize: typography.size.md, fontWeight: typography.weight.bold },
  cardDesc: { fontSize: typography.size.xs, lineHeight: typography.lineHeight.base },
  label: { fontSize: typography.size.sm, fontWeight: typography.weight.bold },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
