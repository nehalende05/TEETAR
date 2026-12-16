import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { FeedCompositionSummary } from '@/features/feed/feedEngine';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { NeumorphicButton } from '../neumorphic/NeumorphicButton';
import { NeumorphicChip } from '../neumorphic/NeumorphicChip';
import { NeumorphicSlider } from '../neumorphic/NeumorphicSlider';
import { NeumorphicToggle } from '../neumorphic/NeumorphicToggle';

interface FeedSettingsContentProps {
  composition?: FeedCompositionSummary;
  onClose?: () => void;
}

export function FeedSettingsContent({ composition, onClose }: FeedSettingsContentProps) {
  const { colors } = useTheme();
  const feedPreferences = useTeetarStore((s) => s.feedPreferences);
  const updateFeedPreferences = useTeetarStore((s) => s.updateFeedPreferences);
  const resetFeedPreferences = useTeetarStore((s) => s.resetFeedPreferences);

  const ratio = feedPreferences.algorithmRatio;
  const followedPct = 100 - ratio;

  const explainComposition = () => {
    if (ratio === 0) return 'Exclusively followed accounts (0% recommended posts).';
    if (ratio <= 25) return `${ratio}% recommended discovery posts and ${followedPct}% followed accounts (minimal discovery).`;
    if (ratio <= 50) return `${ratio}% recommended posts and ${followedPct}% followed accounts (balanced mix).`;
    if (ratio <= 75) return `${ratio}% discovery posts and ${followedPct}% followed accounts (discovery-focused).`;
    return `${ratio}% maximum eligible discovery content.`;
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
      {/* Algorithm Control Slider Card */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.backgroundSecondary, borderColor: colors.border },
        ]}
      >
        <View style={styles.sliderHeader}>
          <View style={styles.sliderTitleWrap}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Algorithm Control Slider
            </Text>
            <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
              Controls Teetar’s own feed engine — moving it never triggers paid X API requests.
            </Text>
          </View>
          <View style={[styles.pctBadge, { backgroundColor: colors.accentSoft }]}>
            <Text style={[styles.pctText, { color: colors.accent }]}>{ratio}%</Text>
          </View>
        </View>

        <NeumorphicSlider
          value={ratio}
          min={0}
          max={100}
          step={5}
          onChange={(val) =>
            updateFeedPreferences({
              algorithmRatio: val,
              chronologicalSort: val === 0 ? feedPreferences.chronologicalSort : false,
            })
          }
          accessibilityLabel="Algorithm control slider"
        />

        <Text style={[styles.explainText, { color: colors.textPrimary }]}>
          {explainComposition()}
        </Text>

        {composition ? (
          <View style={[styles.actualBox, { backgroundColor: colors.surface, borderColor: colors.borderSubtle }]}>
            <Text style={[styles.actualText, { color: colors.textSecondary }]}>
              Loaded feed actual mix: {composition.actualRecommendedPct}% recommended ({composition.recommendedCount}) ·{' '}
              {100 - composition.actualRecommendedPct}% followed ({composition.followedCount})
            </Text>
            {composition.shortfallReason ? (
              <Text style={[styles.shortfallText, { color: colors.warning }]}>
                {composition.shortfallReason}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>

      {/* Sorting & Content Types */}
      <Text style={[styles.groupHeading, { color: colors.textPrimary }]}>Timeline & Sorting</Text>

      <NeumorphicToggle
        label="Chronological sorting"
        description="Sort eligible posts strictly newest-first"
        value={feedPreferences.chronologicalSort}
        onValueChange={(v) => updateFeedPreferences({ chronologicalSort: v })}
      />
      <NeumorphicToggle
        label="Hide recommended posts"
        description="Remove all discovery recommendations from Home"
        value={feedPreferences.hideRecommendedPosts}
        onValueChange={(v) => updateFeedPreferences({ hideRecommendedPosts: v })}
      />
      <NeumorphicToggle
        label="Hide reposts"
        value={feedPreferences.hideReposts}
        onValueChange={(v) => updateFeedPreferences({ hideReposts: v })}
      />
      <NeumorphicToggle
        label="Hide quote posts"
        value={feedPreferences.hideQuotePosts}
        onValueChange={(v) => updateFeedPreferences({ hideQuotePosts: v })}
      />
      <NeumorphicToggle
        label="Hide suggested accounts"
        value={feedPreferences.hideSuggestedAccounts}
        onValueChange={(v) => updateFeedPreferences({ hideSuggestedAccounts: v })}
      />
      <NeumorphicToggle
        label="Hide previously viewed posts"
        value={feedPreferences.hideViewedPosts}
        onValueChange={(v) => updateFeedPreferences({ hideViewedPosts: v })}
      />
      <NeumorphicToggle
        label="Reduce repetitive content"
        description="Limit consecutive bursts from the same author"
        value={feedPreferences.reduceRepetitiveContent}
        onValueChange={(v) => updateFeedPreferences({ reduceRepetitiveContent: v })}
      />

      {/* Media Filters */}
      <Text style={[styles.groupHeading, { color: colors.textPrimary }]}>Media Filters</Text>
      <View style={styles.chipRow}>
        {(
          [
            ['text', 'Text posts'],
            ['images', 'Images'],
            ['videos', 'Videos'],
            ['polls', 'Polls'],
          ] as const
        ).map(([key, label]) => (
          <NeumorphicChip
            key={key}
            label={label}
            selected={feedPreferences.mediaFilters[key]}
            onPress={() =>
              updateFeedPreferences({
                mediaFilters: {
                  ...feedPreferences.mediaFilters,
                  [key]: !feedPreferences.mediaFilters[key],
                },
              })
            }
          />
        ))}
      </View>

      {/* Language Filter */}
      <Text style={[styles.groupHeading, { color: colors.textPrimary }]}>Languages</Text>
      <View style={styles.chipRow}>
        {[
          { code: 'all', label: 'All languages' },
          { code: 'en', label: 'English' },
          { code: 'es', label: 'Spanish' },
          { code: 'ko', label: 'Korean' },
        ].map((lang) => {
          const isAll = lang.code === 'all';
          const selected = isAll
            ? feedPreferences.languages.length === 0
            : feedPreferences.languages.includes(lang.code);
          return (
            <NeumorphicChip
              key={lang.code}
              label={lang.label}
              selected={selected}
              onPress={() => {
                if (isAll) {
                  updateFeedPreferences({ languages: [] });
                } else {
                  const has = feedPreferences.languages.includes(lang.code);
                  updateFeedPreferences({
                    languages: has
                      ? feedPreferences.languages.filter((l) => l !== lang.code)
                      : [...feedPreferences.languages, lang.code],
                  });
                }
              }}
            />
          );
        })}
      </View>

      {/* Actions */}
      <View style={styles.actionStack}>
        <NeumorphicButton
          label="Configure Custom Feeds"
          fullWidth
          onPress={() => {
            onClose?.();
            router.push('/custom-feed');
          }}
        />
        <NeumorphicButton
          label="Manage Content Filters & Muted Words"
          fullWidth
          onPress={() => {
            onClose?.();
            router.push('/settings/content-preferences');
          }}
        />
        <NeumorphicButton
          label="Reset Recommendation Preferences"
          variant="danger"
          fullWidth
          onPress={resetFeedPreferences}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  sectionCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.base,
    gap: spacing.sm,
  },
  sliderHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  sliderTitleWrap: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
  },
  sectionSubtitle: {
    fontSize: typography.size.xs,
    lineHeight: typography.lineHeight.xs,
    marginTop: 2,
  },
  pctBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 1,
    borderRadius: radii.pill,
  },
  pctText: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.extrabold,
    fontVariant: ['tabular-nums'],
  },
  explainText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
  },
  actualBox: {
    borderRadius: radii.sm,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.sm,
    gap: 3,
  },
  actualText: {
    fontSize: typography.size.xs,
  },
  shortfallText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.medium,
  },
  groupHeading: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
    marginTop: spacing.xs,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  actionStack: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
});
