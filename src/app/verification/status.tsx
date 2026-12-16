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

export default function VerificationStatusScreen() {
  const { colors } = useTheme();
  const uid = useTeetarStore((s) => s.auth.currentUserId);
  const apps = useTeetarStore((s) => s.verificationApplications);
  const myApps = apps.filter((a) => a.userId === uid);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Verification Status"
        subtitle="Authentic identity vs paid supporter badges"
        rightSlot={
          <NeumorphicButton
            label="Apply"
            size="sm"
            variant="primary"
            onPress={() => router.push('/verification/apply')}
          />
        }
      />
      <ScrollView contentContainerStyle={styles.body}>
        <View style={[styles.infoCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
          <Text style={[styles.infoTitle, { color: colors.textPrimary }]}>
            How Teetar Verification Works
          </Text>
          <Text style={[styles.infoDesc, { color: colors.textSecondary }]}>
            • Individual, Organisation, Public Institution, Bot, and Parody badges are distinct.{'\n'}
            • Paid supporter perks never grant identity verification.{'\n'}
            • Badges represent identity confirmation, not accuracy of posts.
          </Text>
        </View>

        {myApps.length === 0 ? (
          <EmptyState
            title="No verification applications"
            description="Submit an identity, bot, or parody label request anytime."
            actionLabel="Apply now"
            onAction={() => router.push('/verification/apply')}
          />
        ) : (
          myApps.map((app) => (
            <View
              key={app.id}
              style={[styles.appCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <View style={styles.rowBetween}>
                <Text style={[styles.appName, { color: colors.textPrimary }]}>
                  {app.fullNameOrOrg}
                </Text>
                <Text
                  style={[
                    styles.status,
                    {
                      color:
                        app.status === 'approved'
                          ? colors.success
                          : app.status === 'rejected'
                            ? colors.danger
                            : colors.warning,
                    },
                  ]}
                >
                  {app.status.replace(/_/g, ' ').toUpperCase()}
                </Text>
              </View>
              <Text style={[styles.meta, { color: colors.textSecondary }]}>
                Type: {app.requestedType} · {app.category}
              </Text>
              <Text style={[styles.stmt, { color: colors.textPrimary }]}>{app.statement}</Text>
              {app.decisionExplanation ? (
                <Text style={[styles.explanation, { color: colors.textSecondary }]}>
                  Review note: {app.decisionExplanation}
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
  infoCard: { padding: spacing.base, borderRadius: radii.lg, borderWidth: 1, gap: spacing.xs },
  infoTitle: { fontSize: typography.size.md, fontWeight: typography.weight.bold },
  infoDesc: { fontSize: typography.size.xs, lineHeight: typography.lineHeight.base },
  appCard: { padding: spacing.base, borderRadius: radii.lg, borderWidth: 1, gap: spacing.xs },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  appName: { fontSize: typography.size.base, fontWeight: typography.weight.bold },
  status: { fontSize: 11, fontWeight: typography.weight.bold },
  meta: { fontSize: typography.size.xs },
  stmt: { fontSize: typography.size.sm, marginTop: 2 },
  explanation: { fontSize: typography.size.xs, fontStyle: 'italic', marginTop: 4 },
});
