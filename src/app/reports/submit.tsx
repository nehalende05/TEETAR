import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { NeumorphicButton, NeumorphicChip } from '@/components/neumorphic';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { ModerationReport, ReportReason } from '@/types';
import { reportSchema } from '@/validators/schemas';

const REASONS: { key: ReportReason; label: string }[] = [
  { key: 'harassment', label: 'Harassment' },
  { key: 'hate_speech', label: 'Hate speech' },
  { key: 'spam', label: 'Spam' },
  { key: 'impersonation', label: 'Impersonation' },
  { key: 'scams', label: 'Scams' },
  { key: 'threats', label: 'Threats' },
  { key: 'misleading_information', label: 'Misleading info' },
  { key: 'sensitive_content', label: 'Sensitive content' },
  { key: 'other', label: 'Other' },
];

export default function SubmitReportScreen() {
  const { targetType, targetId, summary } = useLocalSearchParams<{
    targetType?: ModerationReport['targetType'];
    targetId?: string;
    summary?: string;
  }>();

  const { colors, getShadows } = useTheme();
  const submitReport = useTeetarStore((s) => s.submitReport);
  const inputTrack = getShadows(2).trackContainer;

  const [reason, setReason] = useState<ReportReason>('spam');
  const [details, setDetails] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = () => {
    const parsed = reportSchema.safeParse({ reason, details });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check details');
      return;
    }
    const created = submitReport({
      targetType: targetType ?? 'post',
      targetId: targetId ?? 'unknown',
      targetSummary: summary ?? 'Reported Teetar content',
      reason: parsed.data.reason,
      details: parsed.data.details,
    });
    router.replace(`/reports/${created.id}`);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Submit Report"
        subtitle="Generates a trackable reference number"
      />
      <ScrollView contentContainerStyle={styles.body}>
        {summary ? (
          <View style={[styles.targetBox, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
            <Text style={[styles.targetLabel, { color: colors.textMuted }]}>Reported item</Text>
            <Text style={[styles.targetText, { color: colors.textPrimary }]}>{summary}</Text>
          </View>
        ) : null}

        <Text style={[styles.label, { color: colors.textPrimary }]}>Reason</Text>
        <View style={styles.chips}>
          {REASONS.map((r) => (
            <NeumorphicChip
              key={r.key}
              size="sm"
              label={r.label}
              selected={reason === r.key}
              onPress={() => setReason(r.key)}
            />
          ))}
        </View>

        <Text style={[styles.label, { color: colors.textPrimary }]}>Additional context</Text>
        <TextInput
          value={details}
          onChangeText={setDetails}
          placeholder="Describe what policy or safety concern applies…"
          placeholderTextColor={colors.textMuted}
          multiline
          style={[
            styles.textArea,
            inputTrack,
            { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
          ]}
        />

        {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}

        <NeumorphicButton
          label="Submit Report"
          variant="primary"
          elevation={3}
          fullWidth
          onPress={handleSubmit}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { padding: spacing.base, gap: spacing.md },
  targetBox: { padding: spacing.md, borderRadius: radii.md, borderWidth: 1, gap: 3 },
  targetLabel: { fontSize: typography.size.xs, fontWeight: typography.weight.bold },
  targetText: { fontSize: typography.size.sm },
  label: { fontSize: typography.size.sm, fontWeight: typography.weight.bold },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  textArea: {
    minHeight: 110,
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
    fontSize: typography.size.base,
    textAlignVertical: 'top',
  },
  error: { fontSize: typography.size.xs, fontWeight: typography.weight.semibold },
});
