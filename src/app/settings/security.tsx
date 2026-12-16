import React from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function AccountSecurityScreen() {
  const { colors } = useTheme();
  const auth = useTeetarStore((s) => s.auth);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Account Security" subtitle="Active sessions & protection" />
      <ScrollView contentContainerStyle={styles.body}>
        <View style={[styles.card, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Current Active Session</Text>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            Platform: {Platform.OS.toUpperCase()}{'\n'}
            Mode: {auth.isDemoMode ? 'Local Demo Session (SecureStore/AsyncStorage)' : 'Supabase Auth'}{'\n'}
            Last login: {auth.lastLoginAt ? new Date(auth.lastLoginAt).toLocaleString() : 'Active now'}
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Secret & Credential Hygiene</Text>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            • Mobile app uses only public Supabase URL & publishable key.{'\n'}
            • X API bearer tokens & OAuth client secrets are stored strictly in Supabase Edge Function secrets.{'\n'}
            • Password changes & session revocation use Supabase Auth when configured.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { padding: spacing.base, gap: spacing.md },
  card: { padding: spacing.base, borderRadius: radii.lg, borderWidth: 1, gap: spacing.xs },
  title: { fontSize: typography.size.md, fontWeight: typography.weight.bold },
  meta: { fontSize: typography.size.xs, lineHeight: typography.lineHeight.base },
});
