import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NeumorphicChip } from '@/components/neumorphic';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { formatCompactCount } from '@/utils/formatters';

type RangeKey = '7d' | '30d' | '90d' | 'custom';

export default function CreatorAnalyticsScreen() {
  const { colors } = useTheme();
  const currentUserId = useTeetarStore((s) => s.auth.currentUserId);
  const posts = useTeetarStore((s) => s.posts);
  const analyticsByRange = useTeetarStore((s) => s.analyticsByRange);

  const [range, setRange] = useState<RangeKey>('7d');

  const data = analyticsByRange[range];
  const myNativePosts = useMemo(
    () =>
      posts
        .filter((p) => p.authorId === currentUserId)
        .sort((a, b) => b.likeCount + b.replyCount - (a.likeCount + a.replyCount))
        .slice(0, 4),
    [posts, currentUserId]
  );

  const maxImpressions = Math.max(1, ...data.dailySeries.map((d) => d.impressions));

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Creator Analytics"
        subtitle="Free for every creator · No subscription required"
      />
      <ScrollView contentContainerStyle={styles.body}>
        <View style={[styles.notice, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
          <Text style={[styles.noticeTitle, { color: colors.demoBadge }]}>
            {data.isSeededDemo ? 'SEEDED DEMO ANALYTICS + NATIVE POSTS' : 'LIVE NATIVE ANALYTICS'}
          </Text>
          <Text style={[styles.noticeDesc, { color: colors.textSecondary }]}>
            Aggregate audience metrics never expose individual viewer identities. Never presents
            fictional statistics as real X analytics.
          </Text>
        </View>

        <View style={styles.chips}>
          {(
            [
              ['7d', 'Last 7 days'],
              ['30d', 'Last 30 days'],
              ['90d', 'Last 90 days'],
              ['custom', 'Custom range'],
            ] as const
          ).map(([k, label]) => (
            <NeumorphicChip
              key={k}
              size="sm"
              label={label}
              selected={range === k}
              onPress={() => setRange(k)}
            />
          ))}
        </View>

        {/* Key metrics grid (2 columns for clean mobile viewports) */}
        <View style={styles.grid}>
          <MetricCard label="Impressions" value={formatCompactCount(data.impressions)} />
          <MetricCard label="Unique Reach" value={formatCompactCount(data.uniqueReach)} />
          <MetricCard label="Engagement Rate" value={`${data.engagementRatePct}%`} />
          <MetricCard label="Follower Growth" value={`+${data.followerGrowth}`} />
          <MetricCard label="Likes" value={formatCompactCount(data.likes)} />
          <MetricCard label="Replies" value={formatCompactCount(data.replies)} />
          <MetricCard label="Reposts" value={formatCompactCount(data.reposts)} />
          <MetricCard label="Bookmarks" value={formatCompactCount(data.bookmarks)} />
          <MetricCard label="Profile Visits" value={formatCompactCount(data.profileVisits)} />
          <MetricCard
            label="Organic vs Promoted"
            value={`${data.organicReachPct}% / ${data.promotedReachPct}%`}
          />
        </View>

        {/* Performance chart */}
        <View style={[styles.card, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Impressions Over Time
          </Text>
          <View style={styles.chartRow}>
            {data.dailySeries.map((pt) => {
              const barH = Math.max(12, Math.round((pt.impressions / maxImpressions) * 90));
              return (
                <View key={pt.label} style={styles.barCol}>
                  <Text style={[styles.barVal, { color: colors.textMuted }]}>
                    {formatCompactCount(pt.impressions)}
                  </Text>
                  <View
                    style={[styles.bar, { height: barH, backgroundColor: colors.accent }]}
                  />
                  <Text style={[styles.barLabel, { color: colors.textSecondary }]}>
                    {pt.label}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Aggregate Audience Interests */}
        <View style={[styles.card, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Aggregate Audience Interests (Anonymised)
          </Text>
          {data.audienceInterests.map((item) => (
            <View key={item.label} style={styles.interestRow}>
              <Text style={[styles.interestLabel, { color: colors.textPrimary }]}>
                {item.label}
              </Text>
              <View style={[styles.barTrack, { backgroundColor: colors.neuTrackBg }]}>
                <View
                  style={[
                    styles.barFill,
                    { width: `${item.sharePct}%`, backgroundColor: colors.accent },
                  ]}
                />
              </View>
              <Text style={[styles.interestPct, { color: colors.textSecondary }]}>
                {item.sharePct}%
              </Text>
            </View>
          ))}
        </View>

        {/* Post Comparison */}
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Compare Your Recent Posts
        </Text>
        {myNativePosts.map((p) => (
          <Pressable
            key={p.id}
            onPress={() => router.push(`/post/${p.id}`)}
            style={[styles.postCompCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Text numberOfLines={2} style={[styles.postCompText, { color: colors.textPrimary }]}>
              {p.text}
            </Text>
            <Text style={[styles.postCompMetrics, { color: colors.textSecondary }]}>
              Views: {p.viewCount} · Likes: {p.likeCount} · Replies: {p.replyCount} · Bookmarks:{' '}
              {p.bookmarkCount}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.metricCard,
        { backgroundColor: colors.backgroundSecondary, borderColor: colors.borderSubtle },
      ]}
    >
      <Text style={[styles.metricValue, { color: colors.textPrimary }]}>{value}</Text>
      <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { padding: spacing.base, gap: spacing.md, paddingBottom: spacing['2xl'] },
  notice: { padding: spacing.md, borderRadius: radii.md, borderWidth: 1, gap: 3 },
  noticeTitle: { fontSize: 11, fontWeight: typography.weight.bold, letterSpacing: 0.4 },
  noticeDesc: { fontSize: typography.size.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  metricCard: {
    width: '48%',
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 2,
  },
  metricValue: {
    fontSize: typography.size.xl,
    fontWeight: typography.weight.extrabold,
    fontVariant: ['tabular-nums'],
  },
  metricLabel: { fontSize: typography.size.xs },
  card: { padding: spacing.base, borderRadius: radii.lg, borderWidth: 1, gap: spacing.md },
  sectionTitle: { fontSize: typography.size.md, fontWeight: typography.weight.bold },
  chartRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 130 },
  barCol: { alignItems: 'center', flex: 1, gap: 4 },
  barVal: { fontSize: 10 },
  bar: { width: 18, borderRadius: 6 },
  barLabel: { fontSize: 11 },
  interestRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  interestLabel: { width: 110, fontSize: typography.size.xs, fontWeight: typography.weight.medium },
  barTrack: { flex: 1, height: 8, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  interestPct: { width: 34, fontSize: typography.size.xs, textAlign: 'right' },
  postCompCard: { padding: spacing.md, borderRadius: radii.md, borderWidth: 1, gap: 4 },
  postCompText: { fontSize: typography.size.sm, fontWeight: typography.weight.medium },
  postCompMetrics: { fontSize: typography.size.xs, fontVariant: ['tabular-nums'] },
});
