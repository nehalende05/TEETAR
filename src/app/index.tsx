import { Redirect } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { brandConfig } from '@/theme/brand';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function EntryScreen() {
  const { colors } = useTheme();
  const auth = useTeetarStore((s) => s.auth);
  const hasHydrated = useTeetarStore((s) => s._hasHydrated);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 250);
    return () => clearTimeout(timer);
  }, []);

  if (!ready && !hasHydrated) {
    return (
      <View style={[styles.splash, { backgroundColor: colors.background }]}>
        <Text style={[styles.wordmark, { color: colors.textPrimary }]}>
          {brandConfig.wordmarkText}
        </Text>
        <Text style={[styles.tagline, { color: colors.textSecondary }]}>
          {brandConfig.wordmarkTagline}
        </Text>
        <ActivityIndicator size="small" color={colors.accent} style={styles.loader} />
      </View>
    );
  }

  if (!auth.isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  if (!auth.hasCompletedOnboarding) {
    return <Redirect href="/(auth)/onboarding" />;
  }

  return <Redirect href="/(tabs)" />;
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  wordmark: {
    fontSize: 38,
    fontWeight: typography.weight.extrabold,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: typography.size.sm,
    marginTop: spacing.xs,
  },
  loader: {
    marginTop: spacing.lg,
  },
});
