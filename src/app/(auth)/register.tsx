import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NeumorphicButton } from '@/components/neumorphic';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { isSupabaseConfigured } from '@/services/supabaseClient';
import { signUpSupabaseEmail } from '@/services/supabaseDataService';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { registerSchema } from '@/validators/schemas';

export default function RegisterScreen() {
  const { colors, getShadows } = useTheme();
  const insets = useSafeAreaInsets();
  const inputTrack = getShadows(2).trackContainer;
  const registerLocalUser = useTeetarStore((s) => s.registerLocalUser);

  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async () => {
    const parsed = registerSchema.safeParse({ displayName, username, email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check all fields');
      return;
    }
    if (isSupabaseConfigured) {
      const sbRes = await signUpSupabaseEmail({
        email: parsed.data.email,
        password: parsed.data.password,
        displayName: parsed.data.displayName,
        username: parsed.data.username,
      });
      if (!sbRes.ok) {
        setError(sbRes.error ?? 'Supabase registration failed');
        return;
      }
    }
    const res = registerLocalUser({
      email: parsed.data.email,
      displayName: parsed.data.displayName,
      username: parsed.data.username,
    });
    if (!res.ok) {
      setError(res.error ?? 'Could not register account');
      return;
    }
    router.replace('/(auth)/onboarding');
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScreenHeader title="Create Teetar account" subtitle="No external X account required" />
      <ScrollView
        contentContainerStyle={[
          styles.body,
          { paddingBottom: insets.bottom + spacing.xl },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.hint, { color: colors.textSecondary }]}>
          Your Teetar account is independent. After registration you will choose your interests,
          languages, and feed preferences.
        </Text>

        <TextInput
          value={displayName}
          onChangeText={setDisplayName}
          placeholder="Display name"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            inputTrack,
            { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
          ]}
        />
        <TextInput
          value={username}
          onChangeText={setUsername}
          placeholder="Username (letters, numbers, _)"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          style={[
            styles.input,
            inputTrack,
            { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
          ]}
        />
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
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Password (min 8 characters)"
          placeholderTextColor={colors.textMuted}
          secureTextEntry
          style={[
            styles.input,
            inputTrack,
            { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
          ]}
        />

        {error ? <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text> : null}

        <View style={styles.cta}>
          <NeumorphicButton
            label="Continue to Onboarding"
            variant="primary"
            elevation={3}
            fullWidth
            onPress={handleRegister}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  body: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  hint: {
    fontSize: typography.size.sm,
    lineHeight: typography.lineHeight.sm,
  },
  input: {
    minHeight: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.base,
    fontSize: typography.size.base,
  },
  errorText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.medium,
  },
  cta: {
    marginTop: spacing.sm,
  },
});
