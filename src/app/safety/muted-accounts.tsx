import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { NeumorphicButton } from '@/components/neumorphic';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function MutedAccountsScreen() {
  const { colors } = useTheme();
  const mutedIds = useTeetarStore((s) => s.mutedIds);
  const profilesById = useTeetarStore((s) => s.profilesById);
  const toggleMuteAccount = useTeetarStore((s) => s.toggleMuteAccount);

  const mutedProfiles = mutedIds.map((id) => profilesById[id]).filter(Boolean);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Muted Accounts" subtitle="Hidden without notifying the account" />
      <FlatList
        data={mutedProfiles}
        keyExtractor={(p) => p.id}
        renderItem={({ item }) => (
          <View style={[styles.row, { borderBottomColor: colors.borderSubtle }]}>
            <Avatar uri={item.avatarUrl} name={item.displayName} size={40} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.name, { color: colors.textPrimary }]}>{item.displayName}</Text>
              <Text style={[styles.handle, { color: colors.textSecondary }]}>@{item.username}</Text>
            </View>
            <NeumorphicButton
              label="Unmute"
              size="sm"
              onPress={() => toggleMuteAccount(item.id)}
            />
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            title="No muted accounts"
            description="Mute any account from a post’s options menu or profile page."
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.base,
    gap: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  name: { fontSize: typography.size.base, fontWeight: typography.weight.bold },
  handle: { fontSize: typography.size.xs },
});
