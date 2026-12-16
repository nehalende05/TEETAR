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

export default function BlockedAccountsScreen() {
  const { colors } = useTheme();
  const blockedIds = useTeetarStore((s) => s.blockedIds);
  const profilesById = useTeetarStore((s) => s.profilesById);
  const toggleBlock = useTeetarStore((s) => s.toggleBlock);

  const blockedProfiles = blockedIds.map((id) => profilesById[id]).filter(Boolean);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Blocked Accounts" subtitle="Excluded from feeds & recommendations" />
      <FlatList
        data={blockedProfiles}
        keyExtractor={(p) => p.id}
        renderItem={({ item }) => (
          <View style={[styles.row, { borderBottomColor: colors.borderSubtle }]}>
            <Avatar uri={item.avatarUrl} name={item.displayName} size={40} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.name, { color: colors.textPrimary }]}>{item.displayName}</Text>
              <Text style={[styles.handle, { color: colors.textSecondary }]}>@{item.username}</Text>
            </View>
            <NeumorphicButton
              label="Unblock"
              size="sm"
              onPress={() => toggleBlock(item.id)}
            />
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            title="No blocked accounts"
            description="Accounts you block cannot appear in your feeds, replies, or messages."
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
