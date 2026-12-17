import { router } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { NeumorphicButton, NeumorphicChip } from '@/components/neumorphic';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { VerificationApplication } from '@/types';
import { verificationAppSchema } from '@/validators/schemas';

export default function VerificationApplyScreen() {
  const { colors, getShadows } = useTheme();
  const inputTrack = getShadows(2).trackContainer;
  const submitVerificationApp = useTeetarStore((s) => s.submitVerificationApp);

  const [requestedType, setRequestedType] =
    useState<VerificationApplication['requestedType']>('individual');
  const [fullNameOrOrg, setFullNameOrOrg] = useState('');
  const [category, setCategory] = useState('');
  const [referenceUrl, setReferenceUrl] = useState('');
  const [statement, setStatement] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = () => {
    const parsed = verificationAppSchema.safeParse({
      requestedType,
      fullNameOrOrg,
      category,
      referenceUrl: referenceUrl || undefined,
      statement,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid application');
      return;
    }
    submitVerificationApp(parsed.data);
    router.replace('/verification/status');
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Apply for Verification"
        subtitle="Identity-based only — never sold via subscriptions"
      />
      <ScrollView contentContainerStyle={styles.body}>
        <View style={[styles.notice, { backgroundColor: colors.infoSoft, borderColor: colors.info }]}>
          <Text style={[styles.noticeText, { color: colors.textPrimary }]}>
            Prototype Notice: Do NOT upload real government ID documents. Verification here uses
            simulated administrative review to demonstrate authentic non-paid identity badges.
          </Text>
        </View>

        <Text style={[styles.label, { color: colors.textPrimary }]}>Account type</Text>
        <View style={styles.chips}>
          {(
            [
              ['individual', 'Individual'],
              ['organization', 'Organisation'],
              ['government', 'Public institution'],
              ['bot', 'Automated bot'],
              ['parody', 'Parody / fan'],
            ] as const
          ).map(([key, label]) => (
            <NeumorphicChip
              key={key}
              size="sm"
              label={label}
              selected={requestedType === key}
              onPress={() => setRequestedType(key)}
            />
          ))}
        </View>

        <Text style={[styles.label, { color: colors.textPrimary }]}>Full name or organisation</Text>
        <TextInput
          value={fullNameOrOrg}
          onChangeText={setFullNameOrOrg}
          placeholder="Name to display on verification record"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            inputTrack,
            { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
          ]}
        />

        <Text style={[styles.label, { color: colors.textPrimary }]}>Field / category</Text>
        <TextInput
          value={category}
          onChangeText={setCategory}
          placeholder="e.g. Journalist, Civic Transit, Open Source"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            inputTrack,
            { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
          ]}
        />

        <Text style={[styles.label, { color: colors.textPrimary }]}>
          Public website / verification reference (optional)
        </Text>
        <TextInput
          value={referenceUrl}
          onChangeText={setReferenceUrl}
          placeholder="https://..."
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          style={[
            styles.input,
            inputTrack,
            { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
          ]}
        />

        <Text style={[styles.label, { color: colors.textPrimary }]}>Verification statement</Text>
        <TextInput
          value={statement}
          onChangeText={setStatement}
          placeholder="Describe your public identity or automated bot purpose…"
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
          label="Submit Application"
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
  notice: { padding: spacing.md, borderRadius: radii.md, borderWidth: 1 },
  noticeText: { fontSize: typography.size.xs, lineHeight: typography.lineHeight.xs },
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
    minHeight: 96,
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
    fontSize: typography.size.base,
    textAlignVertical: 'top',
  },
  error: { fontSize: typography.size.xs, fontWeight: typography.weight.semibold },
});
