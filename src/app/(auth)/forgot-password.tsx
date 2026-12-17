import { router } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { NeumorphicButton } from '@/components/neumorphic';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { isSupabaseConfigured } from '@/services/supabaseClient';
import { sendSupabasePasswordReset } from '@/services/supabaseDataService';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function ForgotPasswordScreen() {
  const { colors, getShadows } = useTheme();
  const inputTrack = getShadows(2).trackContainer;
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Password recovery" />
      <View style={styles.body}>
        <Text style={[styles.desc, { color: colors.textSecondary }]}>
          {isSupabaseConfigured
            ? 'Enter your email to receive a Supabase Auth password reset link.'
            : 'In local Demo Mode, password recovery is simulated. Enter your email to preview the confirmation workflow.'}
        </Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Email address"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          keyboardType="email-address"
          style={[
            styles.input,
            inputTrack,
            { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
          ]}
        />
        {submitted ? (
          <View style={[styles.notice, { backgroundColor: colors.successSoft }]}>
            <Text style={[styles.noticeText, { color: colors.success }]}>
              If an account exists for {email || 'your email'}, recovery instructions have been queued.
            </Text>
          </View>
        ) : null}
        <NeumorphicButton
          label="Send recovery link"
          variant="primary"
          elevation={3}
          fullWidth
          disabled={!email.trim()}
          onPress={async () => {
            if (isSupabaseConfigured) {
              await sendSupabasePasswordReset(email.trim());
            }
            setSubmitted(true);
          }}
        />
        <NeumorphicButton label="Back to login" fullWidth onPress={() => router.back()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  body: { padding: spacing.lg, gap: spacing.md },
  desc: { fontSize: typography.size.sm, lineHeight: typography.lineHeight.sm },
  input: {
    minHeight: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.base,
    fontSize: typography.size.base,
  },
  notice: { padding: spacing.md, borderRadius: radii.md },
  noticeText: { fontSize: typography.size.sm, fontWeight: typography.weight.medium },
});
