import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { NeumorphicButton, NeumorphicChip } from '@/components/neumorphic';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { appealSchema } from '@/validators/schemas';

export default function AppealSubmitScreen() {
  const { reportId: paramReportId } = useLocalSearchParams<{ reportId?: string }>();
  const { colors, getShadows } = useTheme();
  const reports = useTeetarStore((s) => s.reports);
  const submitAppeal = useTeetarStore((s) => s.submitAppeal);
  const inputTrack = getShadows(2).trackContainer;

  const [selectedReportId, setSelectedReportId] = useState(
    paramReportId ?? reports[0]?.id ?? ''
  );
  const [explanation, setExplanation] = useState('');
  const [supportingInfo, setSupportingInfo] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = () => {
    const parsed = appealSchema.safeParse({
      reportId: selectedReportId,
      explanation,
      supportingInfo: supportingInfo || undefined,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid appeal');
      return;
    }
    submitAppeal(parsed.data);
    router.replace('/appeals');
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Submit Appeal" subtitle="Request reconsideration of a decision" />
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={[styles.label, { color: colors.textPrimary }]}>Select decision / reference</Text>
        <View style={styles.chips}>
          {reports.map((r) => (
            <NeumorphicChip
              key={r.id}
              size="sm"
              label={r.referenceNumber}
              selected={selectedReportId === r.id}
              onPress={() => setSelectedReportId(r.id)}
            />
          ))}
        </View>

        <Text style={[styles.label, { color: colors.textPrimary }]}>Appeal explanation</Text>
        <TextInput
          value={explanation}
          onChangeText={setExplanation}
          placeholder="Explain why this decision should be reversed or updated…"
          placeholderTextColor={colors.textMuted}
          multiline
          style={[
            styles.textArea,
            inputTrack,
            { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
          ]}
        />

        <Text style={[styles.label, { color: colors.textPrimary }]}>
          Supporting information (optional)
        </Text>
        <TextInput
          value={supportingInfo}
          onChangeText={setSupportingInfo}
          placeholder="Optional context or corrections"
          placeholderTextColor={colors.textMuted}
          multiline
          style={[
            styles.input,
            inputTrack,
            { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
          ]}
        />

        {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}

        <NeumorphicButton
          label="Submit Appeal"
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
  label: { fontSize: typography.size.sm, fontWeight: typography.weight.bold },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  input: {
    minHeight: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: typography.size.base,
  },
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
