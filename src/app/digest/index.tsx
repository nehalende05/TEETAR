import { router } from 'expo-router';
import { Newspaper, Settings } from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NeumorphicButton, NeumorphicIconButton } from '@/components/neumorphic';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function DailyDigestScreen() {
  const { colors } = useTheme();
  const digests = useTeetarStore((s) => s.digests);
  const digestPreferences = useTeetarStore((s) => s.digestPreferences);
  const generateDigestNow = useTeetarStore((s) => s.generateDigestNow);

  const latest = digests[0];

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Daily Digest"
        subtitle={`Schedule: ${digestPreferences.schedule} (${digestPreferences.itemCount} items)`}
        rightSlot={
          <NeumorphicIconButton
            size="sm"
            icon={({ color }) => <Settings size={17} color={color} />}
            accessibilityLabel="Digest preferences"
            onPress={() => router.push('/digest/preferences')}
          />
        }
      />

      <ScrollView contentContainerStyle={styles.body}>
        <View style={[styles.banner, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
          <Text style={[styles.bannerTitle, { color: colors.textPrimary }]}>
            Calm Catch-Up Without Endless Scrolling
          </Text>
          <Text style={[styles.bannerDesc, { color: colors.textSecondary }]}>
            Uses locally loaded Teetar-native & demo posts without spending paid X API requests.
          </Text>
          <NeumorphicButton
            label="Generate Digest Now"
            variant="primary"
            elevation={3}
            onPress={() => generateDigestNow('on_demand')}
          />
        </View>

        {!latest ? (
          <EmptyState
            title="No digest generated yet"
            description="Tap Generate Digest Now to compile followed highlights, unread bookmarks, and community updates."
            icon={<Newspaper size={28} color={colors.textMuted} />}
          />
        ) : (
          <View style={styles.list}>
            <Text style={[styles.genMeta, { color: colors.textMuted }]}>
              Generated {new Date(latest.generatedAt).toLocaleString()} · {latest.items.length} items
            </Text>
            {latest.items.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => router.push(`/post/${item.postId}`)}
                style={[styles.itemCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
              >
                <Text style={[styles.sectionPill, { color: colors.accent }]}>
                  {item.section.toUpperCase()}
                </Text>
                <Text style={[styles.itemTitle, { color: colors.textPrimary }]}>{item.title}</Text>
                <Text style={[styles.itemSummary, { color: colors.textSecondary }]}>
                  {item.summary}
                </Text>
                <Text style={[styles.itemLink, { color: colors.accent }]}>Open original post →</Text>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { padding: spacing.base, gap: spacing.md },
  banner: { padding: spacing.base, borderRadius: radii.lg, borderWidth: 1, gap: spacing.sm },
  bannerTitle: { fontSize: typography.size.md, fontWeight: typography.weight.bold },
  bannerDesc: { fontSize: typography.size.xs },
  list: { gap: spacing.sm },
  genMeta: { fontSize: typography.size.xs },
  itemCard: { padding: spacing.md, borderRadius: radii.md, borderWidth: 1, gap: 4 },
  sectionPill: { fontSize: 10, fontWeight: typography.weight.bold, letterSpacing: 0.4 },
  itemTitle: { fontSize: typography.size.base, fontWeight: typography.weight.bold },
  itemSummary: { fontSize: typography.size.sm, lineHeight: typography.lineHeight.sm },
  itemLink: { fontSize: typography.size.xs, fontWeight: typography.weight.semibold, marginTop: 2 },
});
