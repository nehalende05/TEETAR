import { Link, router } from 'expo-router';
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
import { isSupabaseConfigured } from '@/services/supabaseClient';
import { signInSupabaseEmail } from '@/services/supabaseDataService';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { brandConfig } from '@/theme/brand';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { loginSchema } from '@/validators/schemas';

export default function LoginScreen() {
  const { colors, getShadows } = useTheme();
  const insets = useSafeAreaInsets();
  const inputTrack = getShadows(2).trackContainer;
  const signInDemo = useTeetarStore((s) => s.signInDemo);
  const signInWithEmail = useTeetarStore((s) => s.signInWithEmail);

  const [email, setEmail] = useState('alex.demo@teetar.local');
  const [password, setPassword] = useState('demo1234');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid credentials');
      return;
    }
    setError(null);
    setLoading(true);
    if (isSupabaseConfigured) {
      const sbRes = await signInSupabaseEmail(parsed.data.email, parsed.data.password);
      if (!sbRes.ok) {
        setLoading(false);
        setError(sbRes.error ?? 'Unable to sign in');
        return;
      }
    }
    const res = signInWithEmail(parsed.data.email, parsed.data.password);
    setLoading(false);
    if (!res.ok) {
      setError(res.error ?? 'Unable to sign in');
      return;
    }
    router.replace('/(tabs)');
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.xl },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.brandBlock}>
          <Text style={[styles.wordmark, { color: colors.textPrimary }]}>
            {brandConfig.wordmarkText}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            The user controls the platform.
          </Text>
        </View>

        {/* Local Demo Notice */}
        <View
          style={[
            styles.demoBanner,
            { backgroundColor: colors.backgroundSecondary, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.demoTitle, { color: colors.demoBadge }]}>
            {isSupabaseConfigured ? 'SUPABASE CONNECTED' : 'LOCAL DEMO MODE READY'}
          </Text>
          <Text style={[styles.demoBody, { color: colors.textSecondary }]}>
            {isSupabaseConfigured
              ? 'Supabase is configured. You can sign in or explore the local demo dataset.'
              : 'Supabase credentials are not set yet. Sign in instantly with the pre-seeded Demo Account (@alex_rivera) or create a local profile.'}
          </Text>
          <View style={styles.demoActions}>
            <NeumorphicButton
              label="Continue as Demo User (@alex_rivera)"
              variant="primary"
              elevation={3}
              fullWidth
              onPress={() => {
                signInDemo(false);
                router.replace('/(tabs)');
              }}
            />
            <NeumorphicButton
              label="Demo Admin Account (@maya_mod)"
              size="sm"
              fullWidth
              onPress={() => {
                signInDemo(true);
                router.replace('/(tabs)');
              }}
            />
          </View>
        </View>

        <View style={styles.form}>
          <Text style={[styles.sectionLabel, { color: colors.textPrimary }]}>Sign in with email</Text>

          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Email address"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            keyboardType="email-address"
            accessibilityLabel="Email address"
            style={[
              styles.input,
              inputTrack,
              {
                color: colors.textPrimary,
                backgroundColor: colors.neuTrackBg,
              },
            ]}
          />

          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            placeholderTextColor={colors.textMuted}
            secureTextEntry
            accessibilityLabel="Password"
            style={[
              styles.input,
              inputTrack,
              {
                color: colors.textPrimary,
                backgroundColor: colors.neuTrackBg,
              },
            ]}
          />

          {error ? <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text> : null}

          <NeumorphicButton
            label="Sign in"
            elevation={3}
            loading={loading}
            fullWidth
            onPress={handleLogin}
          />

          <View style={styles.linksRow}>
            <Link href="/(auth)/forgot-password" style={[styles.linkText, { color: colors.accent }]}>
              Forgot password?
            </Link>
            <Link href="/(auth)/register" style={[styles.linkText, { color: colors.accent }]}>
              Create Teetar account
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
    gap: spacing.lg,
  },
  brandBlock: {
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  wordmark: {
    fontSize: 38,
    fontWeight: typography.weight.extrabold,
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: typography.size.sm,
    marginTop: spacing.xs,
  },
  demoBanner: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.base,
    gap: spacing.sm,
  },
  demoTitle: {
    fontSize: 11,
    fontWeight: typography.weight.bold,
    letterSpacing: 0.5,
  },
  demoBody: {
    fontSize: typography.size.xs,
    lineHeight: typography.lineHeight.xs,
  },
  demoActions: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  form: {
    gap: spacing.md,
  },
  sectionLabel: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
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
  linksRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  linkText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
  },
});
