import { router } from 'expo-router';
import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { NeumorphicButton } from '@/components/neumorphic';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function ReportTrackingListScreen() {
  const { colors } = useTheme();
  const reports = useTeetarStore((s) => s.reports);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Reports & Tracking"
        subtitle="Transparent status timelines"
        rightSlot={
          <NeumorphicButton
            label="Appeals"
            size="sm"
            onPress={() => router.push('/appeals')}
          />
        }
      />
      <FlatList
        data={reports}
        keyExtractor={(r) => r.id}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push(`/reports/${item.id}`)}
            style={[styles.row, { borderBottomColor: colors.borderSubtle }]}
          >
            <View style={styles.rowTop}>
              <Text style={[styles.ref, { color: colors.accent }]}>{item.referenceNumber}</Text>
              <Text style={[styles.status, { color: colors.textSecondary }]}>
                {item.status.replace(/_/g, ' ').toUpperCase()}
              </Text>
            </View>
            <Text numberOfLines={2} style={[styles.summary, { color: colors.textPrimary }]}>
              {item.targetSummary}
            </Text>
            <Text style={[styles.meta, { color: colors.textMuted }]}>
              Reason: {item.reason.replace(/_/g, ' ')} · {item.updates.length} timeline updates
            </Text>
          </Pressable>
        )}
        ListEmptyComponent={
          <EmptyState
            title="No reports submitted"
            description="Reports you submit appear here with unique reference numbers."
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  row: { padding: spacing.base, borderBottomWidth: StyleSheet.hairlineWidth, gap: 4 },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ref: { fontSize: typography.size.sm, fontWeight: typography.weight.bold },
  status: { fontSize: 11, fontWeight: typography.weight.bold },
  summary: { fontSize: typography.size.base, fontWeight: typography.weight.medium },
  meta: { fontSize: typography.size.xs },
});
