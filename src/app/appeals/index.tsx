import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { NeumorphicButton } from '@/components/neumorphic';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function AppealTrackingScreen() {
  const { colors } = useTheme();
  const appeals = useTeetarStore((s) => s.appeals);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Appeals"
        subtitle="Track moderation appeal outcomes"
        rightSlot={
          <NeumorphicButton
            label="New appeal"
            size="sm"
            variant="primary"
            onPress={() => router.push('/appeals/submit')}
          />
        }
      />
      <ScrollView contentContainerStyle={styles.body}>
        {appeals.length === 0 ? (
          <EmptyState
            title="No appeals submitted"
            description="You can appeal any moderation action from its report details page."
          />
        ) : (
          appeals.map((a) => (
            <View
              key={a.id}
              style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <View style={styles.rowBetween}>
                <Text style={[styles.ref, { color: colors.accent }]}>{a.referenceNumber}</Text>
                <Text style={[styles.status, { color: colors.warning }]}>
                  {a.status.replace(/_/g, ' ').toUpperCase()}
                </Text>
              </View>
              <Text style={[styles.text, { color: colors.textPrimary }]}>{a.explanation}</Text>
              {a.outcomeNote ? (
                <Text style={[styles.outcome, { color: colors.textSecondary }]}>
                  Outcome: {a.outcomeNote}
                </Text>
              ) : null}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { padding: spacing.base, gap: spacing.md },
  card: { padding: spacing.base, borderRadius: radii.lg, borderWidth: 1, gap: spacing.xs },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ref: { fontSize: typography.size.sm, fontWeight: typography.weight.bold },
  status: { fontSize: 11, fontWeight: typography.weight.bold },
  text: { fontSize: typography.size.sm },
  outcome: { fontSize: typography.size.xs, fontStyle: 'italic' },
});
