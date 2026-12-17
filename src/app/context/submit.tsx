import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { NeumorphicButton, NeumorphicChip } from '@/components/neumorphic';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { ContextClassification } from '@/types';
import { contextSubmissionSchema } from '@/validators/schemas';

export default function ContextSubmitScreen() {
  const { postId } = useLocalSearchParams<{ postId: string }>();
  const { colors, getShadows } = useTheme();
  const submitContextCard = useTeetarStore((s) => s.submitContextCard);
  const inputTrack = getShadows(2).trackContainer;

  const [classification, setClassification] = useState<ContextClassification>('supported_fact');
  const [summary, setSummary] = useState('');
  const [sourceLabel, setSourceLabel] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = () => {
    const parsed = contextSubmissionSchema.safeParse({
      classification,
      summary,
      sourceLabel: sourceLabel || undefined,
      sourceUrl: sourceUrl || undefined,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid submission');
      return;
    }
    if (!postId) return;
    submitContextCard({
      postId,
      classification: parsed.data.classification,
      summary: parsed.data.summary,
      sourceLabel: parsed.data.sourceLabel,
      sourceUrl: parsed.data.sourceUrl,
    });
    router.replace(`/context/${postId}`);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Submit Community Context"
        subtitle="Published notes require diverse agreement or review"
      />
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={[styles.label, { color: colors.textPrimary }]}>Claim classification</Text>
        <View style={styles.chips}>
          {(
            [
              ['supported_fact', 'Supported fact'],
              ['opinion', 'Opinion'],
              ['disputed', 'Disputed claim'],
              ['unverified', 'Unverified'],
            ] as const
          ).map(([key, label]) => (
            <NeumorphicChip
              key={key}
              size="sm"
              label={label}
              selected={classification === key}
              onPress={() => setClassification(key)}
            />
          ))}
        </View>

        <Text style={[styles.label, { color: colors.textPrimary }]}>Context summary</Text>
        <TextInput
          value={summary}
          onChangeText={setSummary}
          placeholder="Add neutral, verifiable background or clarification…"
          placeholderTextColor={colors.textMuted}
          multiline
          style={[
            styles.textArea,
            inputTrack,
            { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
          ]}
        />

        <Text style={[styles.label, { color: colors.textPrimary }]}>Source label (optional)</Text>
        <TextInput
          value={sourceLabel}
          onChangeText={setSourceLabel}
          placeholder="e.g. Peer-reviewed report"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            inputTrack,
            { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
          ]}
        />

        <Text style={[styles.label, { color: colors.textPrimary }]}>Source URL (optional)</Text>
        <TextInput
          value={sourceUrl}
          onChangeText={setSourceUrl}
          placeholder="https://..."
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          style={[
            styles.input,
            inputTrack,
            { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
          ]}
        />

        {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}

        <NeumorphicButton
          label="Submit Context Note"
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
    minHeight: 46,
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
