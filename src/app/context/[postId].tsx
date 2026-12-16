import { router, useLocalSearchParams } from 'expo-router';
import { ExternalLink, Flag, ThumbsDown, ThumbsUp } from 'lucide-react-native';
import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NeumorphicButton } from '@/components/neumorphic';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function ContextCardDetailsScreen() {
  const { postId } = useLocalSearchParams<{ postId: string }>();
  const { colors } = useTheme();
  const contextCards = useTeetarStore((s) => s.contextCards);
  const posts = useTeetarStore((s) => s.posts);
  const rateContextCard = useTeetarStore((s) => s.rateContextCard);

  const post = posts.find((p) => p.id === postId);
  const card = contextCards.find((c) => c.postId === postId || c.id === post?.contextCardId);

  if (!card) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <ScreenHeader title="Context Card" />
        <EmptyState
          title="No Context Card yet"
          description="Help readers by submitting factual sources or background context for this post."
          actionLabel="Submit Context"
          onAction={() => router.push(`/context/submit?postId=${postId}`)}
        />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Context Card"
        subtitle="Community context & source verification"
        rightSlot={
          <NeumorphicButton
            label="Add revision"
            size="sm"
            onPress={() => router.push(`/context/submit?postId=${card.postId}`)}
          />
        }
      />
      <ScrollView contentContainerStyle={styles.body}>
        <View style={[styles.card, { backgroundColor: colors.infoSoft, borderColor: colors.info }]}>
          <Text style={[styles.badge, { color: colors.info }]}>
            CLASSIFICATION: {card.classification.replace(/_/g, ' ').toUpperCase()}
          </Text>
          <Text style={[styles.summary, { color: colors.textPrimary }]}>{card.summary}</Text>
          {card.correction ? (
            <Text style={[styles.correction, { color: colors.textPrimary }]}>
              Correction: {card.correction}
            </Text>
          ) : null}
          {card.backgroundInfo ? (
            <Text style={[styles.backgroundInfo, { color: colors.textSecondary }]}>
              Background: {card.backgroundInfo}
            </Text>
          ) : null}
          <Text style={[styles.agreement, { color: colors.textSecondary }]}>
            Diverse contributor agreement score: {Math.round(card.diverseAgreementScore * 100)}% ·{' '}
            {card.isReviewedByModeration ? 'Reviewed by moderation' : 'Pending diverse agreement'}
          </Text>
        </View>

        {/* Sources */}
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Sources ({card.sources.length})
        </Text>
        {card.sources.length === 0 ? (
          <Text style={[styles.emptyNote, { color: colors.textMuted }]}>
            No external source URLs attached yet.
          </Text>
        ) : (
          card.sources.map((src) => (
            <Pressable
              key={src.id}
              onPress={() => void Linking.openURL(src.url)}
              style={[styles.sourceCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}
            >
              <View style={{ flex: 1 }}>
                <Text style={[styles.sourceLabel, { color: colors.textPrimary }]}>{src.label}</Text>
                <Text style={[styles.sourceUrl, { color: colors.accent }]}>{src.url}</Text>
                {src.publishedAt ? (
                  <Text style={[styles.sourceDate, { color: colors.textMuted }]}>
                    Published {src.publishedAt}
                  </Text>
                ) : null}
              </View>
              <ExternalLink size={16} color={colors.accent} />
            </Pressable>
          ))
        )}

        {/* Helpfulness rating */}
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Was this context helpful?
        </Text>
        <View style={styles.rateRow}>
          <NeumorphicButton
            label={`Helpful (${card.helpfulCount})`}
            size="sm"
            selected={card.userRating === 'helpful'}
            icon={({ color, size }) => <ThumbsUp size={size} color={color} />}
            onPress={() => rateContextCard(card.id, 'helpful')}
          />
          <NeumorphicButton
            label={`Not helpful (${card.notHelpfulCount})`}
            size="sm"
            selected={card.userRating === 'not_helpful'}
            icon={({ color, size }) => <ThumbsDown size={size} color={color} />}
            onPress={() => rateContextCard(card.id, 'not_helpful')}
          />
          <NeumorphicButton
            label="Report"
            size="sm"
            icon={({ color, size }) => <Flag size={size} color={color} />}
            onPress={() =>
              router.push(
                `/reports/submit?targetType=context_card&targetId=${card.id}&summary=${encodeURIComponent(
                  card.summary.slice(0, 80)
                )}`
              )
            }
          />
        </View>

        {/* Revision History */}
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Revision History ({card.revisions.length})
        </Text>
        {card.revisions.map((rev) => (
          <View
            key={rev.id}
            style={[styles.revCard, { borderBottomColor: colors.borderSubtle }]}
          >
            <Text style={[styles.revNote, { color: colors.textPrimary }]}>{rev.note}</Text>
            <Text style={[styles.revMeta, { color: colors.textMuted }]}>
              @{rev.updatedByUsername} · {new Date(rev.updatedAt).toLocaleDateString()}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { padding: spacing.base, gap: spacing.md },
  card: { padding: spacing.base, borderRadius: radii.lg, borderWidth: 1, gap: spacing.sm },
  badge: { fontSize: 11, fontWeight: typography.weight.bold, letterSpacing: 0.4 },
  summary: { fontSize: typography.size.base, lineHeight: typography.lineHeight.base, fontWeight: typography.weight.medium },
  correction: { fontSize: typography.size.sm, fontWeight: typography.weight.semibold },
  backgroundInfo: { fontSize: typography.size.sm },
  agreement: { fontSize: typography.size.xs, fontStyle: 'italic' },
  sectionTitle: { fontSize: typography.size.md, fontWeight: typography.weight.bold, marginTop: spacing.xs },
  emptyNote: { fontSize: typography.size.sm },
  sourceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    gap: spacing.sm,
  },
  sourceLabel: { fontSize: typography.size.sm, fontWeight: typography.weight.bold },
  sourceUrl: { fontSize: typography.size.xs, marginTop: 2 },
  sourceDate: { fontSize: 11, marginTop: 2 },
  rateRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  revCard: { paddingVertical: spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth, gap: 2 },
  revNote: { fontSize: typography.size.sm },
  revMeta: { fontSize: typography.size.xs },
});
