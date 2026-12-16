import { router } from 'expo-router';
import { ChevronRight, Shield, ShieldCheck } from 'lucide-react-native';
import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NeumorphicButton, NeumorphicChip, NeumorphicToggle } from '@/components/neumorphic';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function SafetyCentreScreen() {
  const { colors } = useTheme();
  const safetySettings = useTeetarStore((s) => s.safetySettings);
  const blockedIds = useTeetarStore((s) => s.blockedIds);
  const mutedIds = useTeetarStore((s) => s.mutedIds);
  const mutedKeywords = useTeetarStore((s) => s.mutedKeywords);
  const reports = useTeetarStore((s) => s.reports);

  const updateSafetySettings = useTeetarStore((s) => s.updateSafetySettings);
  const enableSafetyMode = useTeetarStore((s) => s.enableSafetyMode);
  const disableSafetyMode = useTeetarStore((s) => s.disableSafetyMode);

  const [previewOpen, setPreviewOpen] = useState(false);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Safety Centre" subtitle="Free essential safety controls for everyone" />
      <ScrollView contentContainerStyle={styles.body}>
        {/* One-Click Safety Mode */}
        <View
          style={[
            styles.safetyCard,
            {
              backgroundColor: safetySettings.safetyModeEnabled
                ? colors.successSoft
                : colors.backgroundSecondary,
              borderColor: safetySettings.safetyModeEnabled ? colors.success : colors.border,
            },
          ]}
        >
          <View style={styles.safetyTop}>
            {safetySettings.safetyModeEnabled ? (
              <ShieldCheck size={22} color={colors.success} />
            ) : (
              <Shield size={22} color={colors.accent} />
            )}
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                One-Click Safety Mode
              </Text>
              <Text style={[styles.cardDesc, { color: colors.textSecondary }]}>
                {safetySettings.safetyModeEnabled
                  ? 'Active — unfamiliar replies, mentions, DMs, and crypto/promo spam are restricted.'
                  : 'Quickly tighten replies, DMs, mentions, and spam filtering during unwanted spikes.'}
              </Text>
            </View>
          </View>

          {safetySettings.safetyModeEnabled ? (
            <NeumorphicButton
              label="Reverse Safety Mode & Restore Previous Settings"
              size="sm"
              fullWidth
              onPress={disableSafetyMode}
            />
          ) : (
            <NeumorphicButton
              label="Review & Activate Safety Mode"
              variant="primary"
              size="sm"
              fullWidth
              onPress={() => setPreviewOpen(true)}
            />
          )}
        </View>

        {/* Interaction Permissions */}
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Who can reply</Text>
        <View style={styles.chips}>
          {(['everyone', 'following', 'mentioned'] as const).map((opt) => (
            <NeumorphicChip
              key={opt}
              size="sm"
              label={opt}
              selected={safetySettings.replyPermission === opt}
              onPress={() => updateSafetySettings({ replyPermission: opt })}
            />
          ))}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Who can mention you</Text>
        <View style={styles.chips}>
          {(['everyone', 'following', 'none'] as const).map((opt) => (
            <NeumorphicChip
              key={opt}
              size="sm"
              label={opt}
              selected={safetySettings.mentionPermission === opt}
              onPress={() => updateSafetySettings({ mentionPermission: opt })}
            />
          ))}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Who can send direct messages
        </Text>
        <View style={styles.chips}>
          {(['everyone', 'following', 'requests', 'none'] as const).map((opt) => (
            <NeumorphicChip
              key={opt}
              size="sm"
              label={opt}
              selected={safetySettings.dmPermission === opt}
              onPress={() => updateSafetySettings({ dmPermission: opt })}
            />
          ))}
        </View>

        <NeumorphicToggle
          label="Discoverable by contact info"
          description="Allow people with your email or phone to find your profile"
          value={safetySettings.discoverableByContact}
          onValueChange={(v) => updateSafetySettings({ discoverableByContact: v })}
        />

        {/* Navigation Links */}
        <View style={[styles.navGroup, { borderTopColor: colors.borderSubtle }]}>
          <SafetyLink
            title="Blocked Accounts"
            value={`${blockedIds.length}`}
            onPress={() => router.push('/safety/blocked')}
          />
          <SafetyLink
            title="Muted Accounts"
            value={`${mutedIds.length}`}
            onPress={() => router.push('/safety/muted-accounts')}
          />
          <SafetyLink
            title="Muted Keywords & Timed Rules"
            value={`${mutedKeywords.length}`}
            onPress={() => router.push('/safety/muted-keywords')}
          />
          <SafetyLink
            title="Content Preferences"
            value="Categories & Blurs"
            onPress={() => router.push('/settings/content-preferences')}
          />
          <SafetyLink
            title="Report History & Tracking"
            value={`${reports.length}`}
            onPress={() => router.push('/reports')}
          />
          <SafetyLink
            title="Account Security & Active Sessions"
            value="Review"
            onPress={() => router.push('/settings/security')}
          />
        </View>
      </ScrollView>

      {/* Pre-activation explanation modal */}
      <Modal visible={previewOpen} transparent animationType="fade" onRequestClose={() => setPreviewOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setPreviewOpen(false)}>
          <Pressable
            onPress={() => {}}
            style={[styles.modalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
              Settings Safety Mode will change
            </Text>
            <Text style={[styles.modalBody, { color: colors.textSecondary }]}>
              • Replies restricted to Followed accounts{'\n'}
              • Mentions restricted to Followed accounts{'\n'}
              • Direct messages limited to Followed accounts{'\n'}
              • Media tags & group adds limited to Followed accounts{'\n'}
              • Crypto & promotional spam hidden in feeds{'\n\n'}
              Your previous permissions are saved so you can reverse these changes anytime.
            </Text>
            <View style={styles.modalActions}>
              <NeumorphicButton label="Cancel" size="sm" onPress={() => setPreviewOpen(false)} />
              <NeumorphicButton
                label="Activate Safety Mode"
                variant="primary"
                size="sm"
                onPress={() => {
                  enableSafetyMode();
                  setPreviewOpen(false);
                }}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function SafetyLink({
  title,
  value,
  onPress,
}: {
  title: string;
  value: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[styles.linkRow, { borderBottomColor: colors.borderSubtle }]}
    >
      <Text style={[styles.linkTitle, { color: colors.textPrimary }]}>{title}</Text>
      <View style={styles.linkRight}>
        <Text style={[styles.linkValue, { color: colors.textSecondary }]}>{value}</Text>
        <ChevronRight size={16} color={colors.textMuted} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { padding: spacing.base, gap: spacing.md, paddingBottom: spacing['2xl'] },
  safetyCard: { padding: spacing.base, borderRadius: radii.lg, borderWidth: 1, gap: spacing.md },
  safetyTop: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  cardTitle: { fontSize: typography.size.md, fontWeight: typography.weight.bold },
  cardDesc: { fontSize: typography.size.xs, lineHeight: typography.lineHeight.xs, marginTop: 2 },
  sectionTitle: { fontSize: typography.size.sm, fontWeight: typography.weight.bold, marginTop: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  navGroup: { borderTopWidth: StyleSheet.hairlineWidth, marginTop: spacing.sm },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 50,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  linkTitle: { fontSize: typography.size.base, fontWeight: typography.weight.medium },
  linkRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  linkValue: { fontSize: typography.size.sm },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.52)', justifyContent: 'center', padding: spacing.lg },
  modalCard: { borderRadius: radii.lg, borderWidth: 1, padding: spacing.lg, gap: spacing.md },
  modalTitle: { fontSize: typography.size.lg, fontWeight: typography.weight.bold },
  modalBody: { fontSize: typography.size.sm, lineHeight: typography.lineHeight.base },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm },
});
