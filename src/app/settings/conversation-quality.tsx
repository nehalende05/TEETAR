import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { NeumorphicChip, NeumorphicToggle } from '@/components/neumorphic';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { ReplySortMode } from '@/types';

export default function ConversationQualitySettingsScreen() {
  const { colors } = useTheme();
  const cq = useTeetarStore((s) => s.conversationQuality);
  const updateConversationQuality = useTeetarStore((s) => s.updateConversationQuality);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Conversation Quality Mode"
        subtitle="Constructive threads without silencing disagreement"
      />
      <ScrollView contentContainerStyle={styles.body}>
        <NeumorphicToggle
          label="Enable Conversation Quality Mode"
          description="Applies thoughtful sorting, slow mode, and duplicate/spam reduction"
          value={cq.enabled}
          onValueChange={(v) => updateConversationQuality({ enabled: v })}
        />
        <NeumorphicToggle
          label="Read-before-sharing reminders"
          description="Gentle reminder when interacting with posts containing external links"
          value={cq.readBeforeShareReminders}
          onValueChange={(v) => updateConversationQuality({ readBeforeShareReminders: v })}
        />
        <NeumorphicToggle
          label="Reconsideration prompts"
          description="Optional pause prompt before sending potentially hostile replies"
          value={cq.reconsiderationPrompts}
          onValueChange={(v) => updateConversationQuality({ reconsiderationPrompts: v })}
        />
        <NeumorphicToggle
          label="Filter duplicate & spam replies"
          value={cq.filterDuplicatesAndSpam}
          onValueChange={(v) => updateConversationQuality({ filterDuplicatesAndSpam: v })}
        />
        <NeumorphicToggle
          label="Hide public engagement counts"
          description="Reduce popularity bias while reading timelines and threads"
          value={cq.hidePublicEngagementCounts}
          onValueChange={(v) => updateConversationQuality({ hidePublicEngagementCounts: v })}
        />

        <Text style={[styles.label, { color: colors.textPrimary }]}>Default reply sort</Text>
        <View style={styles.chips}>
          {(
            [
              ['quality', 'Conversation quality'],
              ['recent', 'Most recent'],
              ['liked', 'Most liked'],
              ['relevant', 'Relevant'],
              ['followed', 'Followed accounts'],
            ] as [ReplySortMode, string][]
          ).map(([k, title]) => (
            <NeumorphicChip
              key={k}
              size="sm"
              label={title}
              selected={cq.defaultReplySort === k}
              onPress={() => updateConversationQuality({ defaultReplySort: k })}
            />
          ))}
        </View>

        <Text style={[styles.label, { color: colors.textPrimary }]}>
          Conversation Slow Mode cooldown
        </Text>
        <View style={styles.chips}>
          {[0, 15, 30, 60].map((sec) => (
            <NeumorphicChip
              key={sec}
              size="sm"
              label={sec === 0 ? 'Off' : `${sec}s`}
              selected={cq.slowModeCooldownSeconds === sec}
              onPress={() => updateConversationQuality({ slowModeCooldownSeconds: sec })}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { padding: spacing.base, gap: spacing.md },
  label: { fontSize: typography.size.sm, fontWeight: typography.weight.bold, marginTop: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
