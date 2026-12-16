import { router } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { NeumorphicButton } from '@/components/neumorphic';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { isSupabaseConfigured } from '@/services/supabaseClient';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function AccountSettingsScreen() {
  const { colors } = useTheme();
  const auth = useTeetarStore((s) => s.auth);
  const profile = useTeetarStore((s) => s.profilesById[auth.currentUserId]);
  const resetDemoData = useTeetarStore((s) => s.resetDemoData);
  const signOut = useTeetarStore((s) => s.signOut);
  const deleteAccount = useTeetarStore((s) => s.deleteAccount);

  const [notice, setNotice] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Account Settings" subtitle={profile ? `@${profile.username}` : undefined} />
      <ScrollView contentContainerStyle={styles.body}>
        <View style={[styles.card, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Account & Persistence Status</Text>
          <Text style={[styles.cardText, { color: colors.textSecondary }]}>
            Email: {auth.email}{'\n'}
            Mode: {auth.isDemoMode ? 'Local Demo Mode (AsyncStorage persisted)' : 'Connected'}{'\n'}
            Supabase URL configured: {isSupabaseConfigured ? 'Yes' : 'No (using local demo repository)'}
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Reset Demo Data</Text>
          <Text style={[styles.cardText, { color: colors.textSecondary }]}>
            Restores the fictional 32-profile, 108-post, 10-community demonstration dataset. Does
            not delete any live external X records.
          </Text>
          <NeumorphicButton
            label="Reset Demo Dataset"
            size="sm"
            onPress={() => {
              resetDemoData();
              setNotice('Demo dataset restored to initial state.');
            }}
          />
        </View>

        {notice ? (
          <View style={[styles.noticeBox, { backgroundColor: colors.successSoft }]}>
            <Text style={{ color: colors.success, fontWeight: '600', fontSize: 13 }}>{notice}</Text>
          </View>
        ) : null}

        <NeumorphicButton
          label="Log out"
          fullWidth
          onPress={() => {
            signOut();
            router.replace('/(auth)/login');
          }}
        />

        {!confirmDelete ? (
          <NeumorphicButton
            label="Delete account"
            variant="danger"
            fullWidth
            onPress={() => setConfirmDelete(true)}
          />
        ) : (
          <View style={[styles.card, { backgroundColor: colors.dangerSoft, borderColor: colors.danger }]}>
            <Text style={[styles.cardTitle, { color: colors.danger }]}>
              Confirm account deletion?
            </Text>
            <Text style={[styles.cardText, { color: colors.textPrimary }]}>
              This clears your local session and resets your local profile state.
            </Text>
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <NeumorphicButton label="Cancel" size="sm" onPress={() => setConfirmDelete(false)} />
              <NeumorphicButton
                label="Confirm Delete"
                variant="danger"
                size="sm"
                onPress={() => {
                  deleteAccount();
                  router.replace('/(auth)/login');
                }}
              />
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { padding: spacing.base, gap: spacing.md },
  card: { padding: spacing.base, borderRadius: radii.lg, borderWidth: 1, gap: spacing.sm },
  cardTitle: { fontSize: typography.size.md, fontWeight: typography.weight.bold },
  cardText: { fontSize: typography.size.xs, lineHeight: typography.lineHeight.base },
  noticeBox: { padding: spacing.md, borderRadius: radii.md },
});
