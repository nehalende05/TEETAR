import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { NeumorphicButton } from '@/components/neumorphic';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { VerificationBadge } from '@/components/ui/VerificationBadge';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function FollowersScreen() {
  const { userId } = useLocalSearchParams<{ userId?: string }>();
  const { colors } = useTheme();
  const profilesById = useTeetarStore((s) => s.profilesById);
  const followerIds = useTeetarStore((s) => s.followerIds);
  const followedIds = useTeetarStore((s) => s.followedIds);
  const toggleFollow = useTeetarStore((s) => s.toggleFollow);

  const list = followerIds.map((id) => profilesById[id]).filter(Boolean);
  const owner = userId ? profilesById[userId] : undefined;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Followers"
        subtitle={owner ? `@${owner.username}` : undefined}
      />
      <FlatList
        data={list}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const isFollowing = followedIds.includes(item.id);
          return (
            <Pressable
              onPress={() => router.push(`/profile/${item.id}`)}
              style={[styles.row, { borderBottomColor: colors.borderSubtle }]}
            >
              <Avatar uri={item.avatarUrl} name={item.displayName} size={42} />
              <View style={styles.info}>
                <View style={styles.nameRow}>
                  <Text style={[styles.name, { color: colors.textPrimary }]}>{item.displayName}</Text>
                  <VerificationBadge type={item.verificationType} source={item.source} />
                </View>
                <Text style={[styles.handle, { color: colors.textSecondary }]}>@{item.username}</Text>
              </View>
              <NeumorphicButton
                label={isFollowing ? 'Following' : 'Follow back'}
                size="sm"
                selected={isFollowing}
                variant={isFollowing ? 'neutral' : 'primary'}
                onPress={() => toggleFollow(item.id)}
              />
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <EmptyState title="No followers yet" description="Followers will appear here." />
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
  info: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center' },
  name: { fontSize: typography.size.base, fontWeight: typography.weight.bold },
  handle: { fontSize: typography.size.xs },
});
