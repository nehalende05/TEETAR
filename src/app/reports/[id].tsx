import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { NeumorphicButton } from '@/components/neumorphic';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function ReportDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const reports = useTeetarStore((s) => s.reports);
  const report = reports.find((r) => r.id === id);

  if (!report) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <ScreenHeader title="Moderation Details" />
        <EmptyState title="Report not found" description="Check your report tracking list." />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={report.referenceNumber}
        subtitle={`Status: ${report.status.replace(/_/g, ' ')}`}
      />
      <ScrollView contentContainerStyle={styles.body}>
        <View style={[styles.card, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
          <Text style={[styles.label, { color: colors.textMuted }]}>Reported target</Text>
          <Text style={[styles.val, { color: colors.textPrimary }]}>{report.targetSummary}</Text>
          <Text style={[styles.label, { color: colors.textMuted, marginTop: 6 }]}>Reason & details</Text>
          <Text style={[styles.val, { color: colors.textPrimary }]}>
            {report.reason.replace(/_/g, ' ')} — {report.details}
          </Text>
        </View>

        {report.actionTaken ? (
          <View style={[styles.card, { backgroundColor: colors.warningSoft, borderColor: colors.warning }]}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Moderation Action Details
            </Text>
            <Text style={[styles.val, { color: colors.textPrimary }]}>
              Reason: {report.actionTaken.reason}
            </Text>
            <Text style={[styles.val, { color: colors.textSecondary }]}>
              Guideline: {report.actionTaken.guideline}
            </Text>
            <Text style={[styles.val, { color: colors.textSecondary }]}>
              Restriction: {report.actionTaken.restrictionDuration}
            </Text>
            <Text style={[styles.meta, { color: colors.textMuted }]}>
              Decision type: {report.actionTaken.isAutomated ? 'Automated' : 'Simulated Moderator Review'} ({report.actionTaken.actorLabel})
            </Text>
            <View style={{ marginTop: spacing.xs }}>
              <NeumorphicButton
                label="Submit Appeal"
                size="sm"
                variant="primary"
                onPress={() => router.push(`/appeals/submit?reportId=${report.id}`)}
              />
            </View>
          </View>
        ) : null}

        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Status Timeline</Text>
        {report.updates.map((upd) => (
          <View key={upd.id} style={[styles.timelineRow, { borderLeftColor: colors.accent }]}>
            <Text style={[styles.updStatus, { color: colors.accent }]}>
              {upd.status.replace(/_/g, ' ').toUpperCase()} ·{' '}
              {upd.isAutomated ? 'Automated' : 'Simulated Moderator'}
            </Text>
            <Text style={[styles.updNote, { color: colors.textPrimary }]}>{upd.note}</Text>
            <Text style={[styles.meta, { color: colors.textMuted }]}>
              {new Date(upd.createdAt).toLocaleString()}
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
  card: { padding: spacing.base, borderRadius: radii.lg, borderWidth: 1, gap: 4 },
  label: { fontSize: typography.size.xs, fontWeight: typography.weight.bold },
  val: { fontSize: typography.size.sm, lineHeight: typography.lineHeight.sm },
  meta: { fontSize: 11, marginTop: 2 },
  sectionTitle: { fontSize: typography.size.md, fontWeight: typography.weight.bold },
  timelineRow: { borderLeftWidth: 2, paddingLeft: spacing.md, gap: 3, paddingVertical: 4 },
  updStatus: { fontSize: 11, fontWeight: typography.weight.bold },
  updNote: { fontSize: typography.size.sm },
});
