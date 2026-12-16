import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NeumorphicButton } from '@/components/neumorphic';
import { brandConfig } from '@/theme/brand';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function SplashScreen() {
  const { colors } = useTheme();

  useEffect(() => {
    const t = setTimeout(() => {
      router.replace('/(auth)/login');
    }, 1200);
    return () => clearTimeout(t);
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.wordmark, { color: colors.textPrimary }]}>
        {brandConfig.wordmarkText}
      </Text>
      <Text style={[styles.tagline, { color: colors.textSecondary }]}>
        Control · Trust · Transparency · Community · Expression
      </Text>
      <View style={styles.skip}>
        <NeumorphicButton
          label="Continue"
          size="sm"
          onPress={() => router.replace('/(auth)/login')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  wordmark: {
    fontSize: 42,
    fontWeight: typography.weight.extrabold,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: typography.size.sm,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  skip: {
    marginTop: spacing.xl,
  },
});
