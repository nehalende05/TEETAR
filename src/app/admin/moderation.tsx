import { ShieldAlert } from 'lucide-react-native';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { NeumorphicButton, NeumorphicTab } from '@/components/neumorphic';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function AdminModerationScreen() {
  const { colors, getShadows } = useTheme();
  const inputTrack = getShadows(2).trackContainer;
  const currentUserId = useTeetarStore((s) => s.auth.currentUserId);
  const me = useTeetarStore((s) => s.profilesById[currentUserId]);
  const reports = useTeetarStore((s) => s.reports);
  const appeals = useTeetarStore((s) => s.appeals);
  const verificationApps = useTeetarStore((s) => s.verificationApplications);
  const auditLogs = useTeetarStore((s) => s.adminAuditLogs);

  const adminReviewReport = useTeetarStore((s) => s.adminReviewReport);
  const adminReviewAppeal = useTeetarStore((s) => s.adminReviewAppeal);
  const adminReviewVerification = useTeetarStore((s) => s.adminReviewVerification);

  const [tab, setTab] = useState<'reports' | 'appeals' | 'verification' | 'audit'>('reports');
  const [decisionNote, setDecisionNote] = useState('Reviewed under Teetar simulated moderation policy.');

  const isAuthorised = me?.role === 'admin' || me?.role === 'moderator';

  if (!isAuthorised) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <ScreenHeader title="Admin Moderation" subtitle="Restricted interface" />
        <EmptyState
          title="Administrator access required"
          description="Ordinary accounts cannot access moderation tools or self-assign admin privileges. Sign in with the Demo Admin account (@maya_mod) or configure an admin role in Supabase."
          icon={<ShieldAlert size={32} color={colors.danger} />}
        />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Admin Moderation Console"
        subtitle={`Signed in as @${me.username} (${me.role}) · Simulated review`}
      />

      <View style={[styles.tabsRow, { borderBottomColor: colors.borderSubtle }]}>
        <NeumorphicTab size="sm" label={`Reports (${reports.length})`} selected={tab === 'reports'} onPress={() => setTab('reports')} />
        <NeumorphicTab size="sm" label={`Appeals (${appeals.length})`} selected={tab === 'appeals'} onPress={() => setTab('appeals')} />
        <NeumorphicTab size="sm" label="Verification" selected={tab === 'verification'} onPress={() => setTab('verification')} />
        <NeumorphicTab size="sm" label="Audit" selected={tab === 'audit'} onPress={() => setTab('audit')} />
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <TextInput
          value={decisionNote}
          onChangeText={setDecisionNote}
          placeholder="Decision explanation / audit note"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            inputTrack,
            { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
          ]}
        />

        {tab === 'reports'
          ? reports.map((rep) => (
              <View key={rep.id} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.ref, { color: colors.accent }]}>
                  {rep.referenceNumber} · {rep.status.toUpperCase()}
                </Text>
                <Text style={[styles.summary, { color: colors.textPrimary }]}>{rep.targetSummary}</Text>
                <Text style={[styles.meta, { color: colors.textSecondary }]}>
                  Reason: {rep.reason} — {rep.details}
                </Text>
                <View style={styles.btnRow}>
                  <NeumorphicButton
                    label="Under review"
                    size="sm"
                    onPress={() => adminReviewReport(rep.id, 'under_review', decisionNote)}
                  />
                  <NeumorphicButton
                    label="No violation"
                    size="sm"
                    onPress={() => adminReviewReport(rep.id, 'no_violation_found', decisionNote)}
                  />
                  <NeumorphicButton
                    label="Take action"
                    size="sm"
                    variant="danger"
                    onPress={() =>
                      adminReviewReport(
                        rep.id,
                        'action_taken',
                        decisionNote,
                        '7-day discovery suppression'
                      )
                    }
                  />
                </View>
              </View>
            ))
          : null}

        {tab === 'appeals'
          ? appeals.map((app) => (
              <View key={app.id} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.ref, { color: colors.accent }]}>
                  Appeal {app.referenceNumber} · {app.status.toUpperCase()}
                </Text>
                <Text style={[styles.summary, { color: colors.textPrimary }]}>{app.explanation}</Text>
                <View style={styles.btnRow}>
                  <NeumorphicButton
                    label="Approve appeal"
                    size="sm"
                    variant="primary"
                    onPress={() => adminReviewAppeal(app.id, 'approved', decisionNote)}
                  />
                  <NeumorphicButton
                    label="Reject appeal"
                    size="sm"
                    variant="danger"
                    onPress={() => adminReviewAppeal(app.id, 'rejected', decisionNote)}
                  />
                </View>
              </View>
            ))
          : null}

        {tab === 'verification'
          ? verificationApps.map((v) => (
              <View key={v.id} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.ref, { color: colors.accent }]}>
                  {v.fullNameOrOrg} ({v.requestedType}) · {v.status.toUpperCase()}
                </Text>
                <Text style={[styles.summary, { color: colors.textPrimary }]}>{v.statement}</Text>
                <View style={styles.btnRow}>
                  <NeumorphicButton
                    label="Approve badge"
                    size="sm"
                    variant="primary"
                    onPress={() => adminReviewVerification(v.id, 'approved', decisionNote)}
                  />
                  <NeumorphicButton
                    label="Reject"
                    size="sm"
                    variant="danger"
                    onPress={() => adminReviewVerification(v.id, 'rejected', decisionNote)}
                  />
                </View>
              </View>
            ))
          : null}

        {tab === 'audit'
          ? auditLogs.map((log) => (
              <View key={log.id} style={[styles.auditRow, { borderBottomColor: colors.borderSubtle }]}>
                <Text style={[styles.summary, { color: colors.textPrimary }]}>{log.action}</Text>
                <Text style={[styles.meta, { color: colors.textSecondary }]}>
                  @{log.adminUsername} · {log.targetSummary}
                </Text>
              </View>
            ))
          : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  tabsRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexWrap: 'wrap',
  },
  body: { padding: spacing.base, gap: spacing.md, paddingBottom: spacing['2xl'] },
  input: {
    minHeight: 44,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: typography.size.sm,
  },
  card: { padding: spacing.base, borderRadius: radii.lg, borderWidth: 1, gap: spacing.xs + 2 },
  ref: { fontSize: 11, fontWeight: typography.weight.bold },
  summary: { fontSize: typography.size.sm, fontWeight: typography.weight.medium },
  meta: { fontSize: typography.size.xs },
  btnRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.xs },
  auditRow: { paddingVertical: spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth, gap: 2 },
});
