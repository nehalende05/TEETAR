import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { NeumorphicChip, NeumorphicToggle } from '@/components/neumorphic';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function NotificationPreferencesScreen() {
  const { colors } = useTheme();
  const prefs = useTeetarStore((s) => s.notificationPreferences);
  const update = useTeetarStore((s) => s.updateNotificationPreferences);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Notification Preferences"
        subtitle="In-app centre · Promotional alerts off by default"
      />
      <ScrollView contentContainerStyle={styles.body}>
        <NeumorphicToggle
          label="Mentions"
          value={prefs.mentions}
          onValueChange={(v) => update({ mentions: v })}
        />
        <NeumorphicToggle
          label="Replies"
          value={prefs.replies}
          onValueChange={(v) => update({ replies: v })}
        />
        <NeumorphicToggle
          label="Direct messages"
          value={prefs.messages}
          onValueChange={(v) => update({ messages: v })}
        />
        <NeumorphicToggle
          label="Community updates"
          value={prefs.communities}
          onValueChange={(v) => update({ communities: v })}
        />
        <NeumorphicToggle
          label="Security alerts"
          value={prefs.securityAlerts}
          onValueChange={(v) => update({ securityAlerts: v })}
        />
        <NeumorphicToggle
          label="Moderation & report updates"
          value={prefs.moderationUpdates}
          onValueChange={(v) => update({ moderationUpdates: v })}
        />
        <NeumorphicToggle
          label="Promotional notifications"
          description="Disabled by default; Teetar avoids re-engagement bait prompts"
          value={prefs.promotionalNotifications}
          onValueChange={(v) => update({ promotionalNotifications: v })}
        />
        <NeumorphicToggle
          label="Batch non-urgent notifications"
          value={prefs.batchingEnabled}
          onValueChange={(v) => update({ batchingEnabled: v })}
        />
        <NeumorphicToggle
          label="Priority accounts only"
          value={prefs.priorityAccountsOnly}
          onValueChange={(v) => update({ priorityAccountsOnly: v })}
        />
        <NeumorphicToggle
          label="Quiet hours"
          description={`Pause alerts from ${prefs.quietHoursStart} to ${prefs.quietHoursEnd}`}
          value={prefs.quietHoursEnabled}
          onValueChange={(v) => update({ quietHoursEnabled: v })}
        />

        {prefs.quietHoursEnabled ? (
          <View style={styles.chips}>
            {[
              ['21:00', '07:00'],
              ['22:00', '07:00'],
              ['23:00', '08:00'],
            ].map(([start, end]) => (
              <NeumorphicChip
                key={start}
                size="sm"
                label={`${start} – ${end}`}
                selected={prefs.quietHoursStart === start}
                onPress={() => update({ quietHoursStart: start, quietHoursEnd: end })}
              />
            ))}
          </View>
        ) : null}

        <Text style={[styles.note, { color: colors.textMuted }]}>
          Push notifications are not enabled automatically in Expo Go; all preferences govern the
          in-app Notification Centre.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { padding: spacing.base, gap: spacing.sm, paddingBottom: spacing['2xl'] },
  chips: { flexDirection: 'row', gap: spacing.sm, marginVertical: spacing.xs },
  note: { fontSize: typography.size.xs, marginTop: spacing.sm },
});
