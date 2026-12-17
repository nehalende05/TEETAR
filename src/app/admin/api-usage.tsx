import { Activity, ShieldAlert } from 'lucide-react-native';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { NeumorphicButton, NeumorphicToggle } from '@/components/neumorphic';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import {
  canSpendXBudget,
  fetchAuthorisedXFeed,
  normaliseMockOrLiveXPayload,
} from '@/services/xFeedService';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function AdminApiUsageScreen() {
  const { colors } = useTheme();
  const currentUserId = useTeetarStore((s) => s.auth.currentUserId);
  const me = useTeetarStore((s) => s.profilesById[currentUserId]);
  const apiBudget = useTeetarStore((s) => s.apiBudget);
  const updateApiBudget = useTeetarStore((s) => s.updateApiBudget);
  const appendApiUsageLog = useTeetarStore((s) => s.appendApiUsageLog);

  const [mockNotice, setMockNotice] = useState<string | null>(null);

  const isAuthorised = me?.role === 'admin' || me?.role === 'moderator';

  if (!isAuthorised) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <ScreenHeader title="API Usage & Budget" subtitle="Restricted interface" />
        <EmptyState
          title="Administrator access required"
          description="Only authorised administrators can inspect X API usage, quotas, and budget controls."
          icon={<ShieldAlert size={32} color={colors.danger} />}
        />
      </View>
    );
  }

  const runDryMockTest = () => {
    const samplePayload = {
      source: 'live_x',
      posts: [
        {
          externalPostId: 'mock_1001',
          text: 'Mocked X API v2 response normalised cleanly with attribution preserved (zero credits spent).',
          createdAt: new Date().toISOString(),
          externalUrl: 'https://x.com/i/status/mock_1001',
          author: {
            externalUserId: 'x_mock_author',
            username: 'x_demo_source',
            displayName: 'Attributed External Source',
          },
          metrics: { likeCount: 12, replyCount: 2, repostCount: 3 },
        },
      ],
      nextToken: null,
      usage: {
        estimatedCostUsd: 0,
        requestsUsedToday: apiBudget.requestsUsedToday,
        dailyRequestLimit: apiBudget.dailyRequestLimit,
        remainingBudgetUsd: apiBudget.dailyBudgetUsd,
      },
    };
    const res = normaliseMockOrLiveXPayload(samplePayload);
    appendApiUsageLog({
      id: `log_mock_${Date.now()}`,
      endpoint: 'x-feed (local mock)',
      requestedPosts: 1,
      returnedPosts: res.posts.length,
      estimatedCostUsd: 0,
      status: 'mocked',
      message: `Normalised ${res.posts.length} mock X post safely without spending credits.`,
      createdAt: new Date().toISOString(),
    });
    setMockNotice(`Normalised ${res.posts.length} mock X post (${res.posts[0]?.externalUrl}). $0.00 spent.`);
  };

  const budgetCheck = canSpendXBudget(apiBudget, apiBudget.maxPostsPerRequest);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="API Usage & Budget"
        subtitle="Estimated application-side tracking (not official X billing)"
      />
      <ScrollView contentContainerStyle={styles.body}>
        <View style={[styles.card, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
            Live X Integration Status
          </Text>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            Status: {apiBudget.integrationEnabled ? 'ENABLED (Requires Edge Function secrets)' : 'DISABLED (Demo Mode)'}{'\n'}
            Max posts per request: {apiBudget.maxPostsPerRequest}{'\n'}
            Daily request quota: {apiBudget.requestsUsedToday} / {apiBudget.dailyRequestLimit}{'\n'}
            Daily budget cap (est.): ${apiBudget.dailyBudgetUsd.toFixed(2)}{'\n'}
            Estimated spend today: ${apiBudget.estimatedSpendTodayUsd.toFixed(4)}{'\n'}
            Preflight guard: {budgetCheck.allowed ? 'Ready' : budgetCheck.reason}
          </Text>
        </View>

        <NeumorphicToggle
          label="Enable Live X Integration flag"
          description="Remains blocked if daily budget is $0.00 or Edge Function secrets are unset"
          value={apiBudget.integrationEnabled}
          onValueChange={(v) => updateApiBudget({ integrationEnabled: v })}
        />

        <View style={styles.btnRow}>
          <NeumorphicButton
            label="Test Normalised Mock X Payload ($0.00)"
            variant="primary"
            size="sm"
            icon={({ color, size }) => <Activity size={size} color={color} />}
            onPress={runDryMockTest}
          />
          <NeumorphicButton
            label="Test Guarded Edge Function Call"
            size="sm"
            onPress={async () => {
              const res = await fetchAuthorisedXFeed({
                query: 'design systems',
                budget: apiBudget,
                onLog: appendApiUsageLog,
              });
              setMockNotice(res.message);
            }}
          />
          <NeumorphicButton
            label="Set $0.00 Safe Cap"
            size="sm"
            onPress={() => updateApiBudget({ dailyBudgetUsd: 0, integrationEnabled: false })}
          />
        </View>

        {mockNotice ? (
          <View style={[styles.notice, { backgroundColor: colors.infoSoft }]}>
            <Text style={{ color: colors.info, fontSize: 12, fontWeight: '600' }}>{mockNotice}</Text>
          </View>
        ) : null}

        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Request & Guard History ({apiBudget.logs.length})
        </Text>
        {apiBudget.logs.map((log) => (
          <View key={log.id} style={[styles.logRow, { borderBottomColor: colors.borderSubtle }]}>
            <Text style={[styles.logTitle, { color: colors.textPrimary }]}>
              {log.endpoint} · {log.status.toUpperCase()}
            </Text>
            <Text style={[styles.meta, { color: colors.textSecondary }]}>{log.message}</Text>
            <Text style={[styles.logSub, { color: colors.textMuted }]}>
              Est. ${log.estimatedCostUsd.toFixed(4)} · {new Date(log.createdAt).toLocaleString()}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { padding: spacing.base, gap: spacing.md, paddingBottom: spacing['2xl'] },
  card: { padding: spacing.base, borderRadius: radii.lg, borderWidth: 1, gap: spacing.xs },
  cardTitle: { fontSize: typography.size.md, fontWeight: typography.weight.bold },
  meta: { fontSize: typography.size.xs, lineHeight: typography.lineHeight.base },
  btnRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  notice: { padding: spacing.md, borderRadius: radii.md },
  sectionTitle: { fontSize: typography.size.md, fontWeight: typography.weight.bold },
  logRow: { paddingVertical: spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth, gap: 2 },
  logTitle: { fontSize: typography.size.sm, fontWeight: typography.weight.bold },
  logSub: { fontSize: 11 },
});
