import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import {
  BarChart3,
  Flag,
  Mail,
  ShieldAlert,
  Star,
  VolumeX,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  NeumorphicButton,
  NeumorphicIconButton,
  NeumorphicTab,
} from '@/components/neumorphic';
import { PostCard } from '@/components/posts/PostCard';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { VerificationBadge } from '@/components/ui/VerificationBadge';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { formatCompactCount } from '@/utils/formatters';

type ProfileTab = 'posts' | 'replies' | 'media' | 'likes';

export default function UserProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();

  const currentUserId = useTeetarStore((s) => s.auth.currentUserId);
  const profilesById = useTeetarStore((s) => s.profilesById);
  const posts = useTeetarStore((s) => s.posts);
  const followedIds = useTeetarStore((s) => s.followedIds);
  const followerIds = useTeetarStore((s) => s.followerIds);
  const blockedIds = useTeetarStore((s) => s.blockedIds);
  const mutedIds = useTeetarStore((s) => s.mutedIds);
  const likedPostIds = useTeetarStore((s) => s.likedPostIds);
  const prioritizedIds = useTeetarStore((s) => s.feedPreferences.prioritizedAccountIds);

  const toggleFollow = useTeetarStore((s) => s.toggleFollow);
  const toggleBlock = useTeetarStore((s) => s.toggleBlock);
  const toggleMuteAccount = useTeetarStore((s) => s.toggleMuteAccount);
  const togglePrioritizeAccount = useTeetarStore((s) => s.togglePrioritizeAccount);
  const startConversationWith = useTeetarStore((s) => s.startConversationWith);

  const [tab, setTab] = useState<ProfileTab>('posts');

  const targetId = id || currentUserId;
  const profile = profilesById[targetId];
  const isMe = targetId === currentUserId;
  const isFollowing = followedIds.includes(targetId);
  const isBlocked = blockedIds.includes(targetId);
  const isMuted = mutedIds.includes(targetId);
  const isPrioritized = prioritizedIds.includes(targetId);

  const tabPosts = useMemo(() => {
    if (!profile || isBlocked) return [];
    if (tab === 'likes' && isMe) {
      return posts.filter((p) => likedPostIds.includes(p.id));
    }
    if (tab === 'media') {
      return posts.filter((p) => p.authorId === targetId && p.media.length > 0);
    }
    if (tab === 'replies') {
      return posts.filter((p) => p.authorId === targetId && Boolean(p.replyToPostId));
    }
    return posts.filter((p) => p.authorId === targetId && !p.replyToPostId);
  }, [profile, isBlocked, tab, isMe, posts, likedPostIds, targetId]);

  if (!profile) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <ScreenHeader title="Profile" />
        <EmptyState title="Account not found" description="This profile does not exist." />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={profile.displayName}
        subtitle={`${profile.postsCount} posts`}
        rightSlot={
          isMe ? (
            <NeumorphicIconButton
              size="sm"
              elevation={2}
              icon={({ color }) => <BarChart3 size={17} color={color} />}
              accessibilityLabel="Open Creator Analytics"
              onPress={() => router.push('/analytics')}
            />
          ) : (
            <NeumorphicIconButton
              size="sm"
              elevation={1}
              icon={({ color }) => <Flag size={16} color={color} />}
              accessibilityLabel="Report account"
              onPress={() =>
                router.push(
                  `/reports/submit?targetType=profile&targetId=${profile.id}&summary=${encodeURIComponent(
                    `@${profile.username} (${profile.displayName})`
                  )}`
                )
              }
            />
          )
        }
      />

      <FlatList
        data={tabPosts}
        keyExtractor={(p) => p.id}
        ListHeaderComponent={
          <View>
            {/* Cover */}
            {profile.coverUrl ? (
              <Image
                source={{ uri: profile.coverUrl }}
                contentFit="cover"
                style={[styles.cover, { backgroundColor: colors.surfaceElevated }]}
              />
            ) : (
              <View style={[styles.cover, { backgroundColor: colors.neuTrackBg }]} />
            )}

            <View style={styles.profileBody}>
              <View style={styles.avatarActionsRow}>
                <View style={[styles.avatarBorder, { borderColor: colors.background }]}>
                  <Avatar uri={profile.avatarUrl} name={profile.displayName} size={74} />
                </View>

                <View style={styles.topButtons}>
                  {isMe ? (
                    <>
                      <NeumorphicButton
                        label="Edit profile"
                        size="sm"
                        onPress={() => router.push('/profile/edit')}
                      />
                      <NeumorphicButton
                        label="Analytics"
                        size="sm"
                        variant="primary"
                        onPress={() => router.push('/analytics')}
                      />
                    </>
                  ) : (
                    <>
                      <NeumorphicIconButton
                        size="sm"
                        selected={isPrioritized}
                        icon={({ color }) => <Star size={16} color={color} />}
                        accessibilityLabel="Prioritise account in feed"
                        onPress={() => togglePrioritizeAccount(profile.id)}
                      />
                      <NeumorphicIconButton
                        size="sm"
                        icon={({ color }) => <Mail size={16} color={color} />}
                        accessibilityLabel="Send direct message"
                        onPress={() => {
                          const conv = startConversationWith(profile.id);
                          router.push(`/messages/${conv.id}`);
                        }}
                      />
                      <NeumorphicIconButton
                        size="sm"
                        selected={isMuted}
                        icon={({ color }) => <VolumeX size={16} color={color} />}
                        accessibilityLabel="Mute account"
                        onPress={() => toggleMuteAccount(profile.id)}
                      />
                      <NeumorphicIconButton
                        size="sm"
                        selected={isBlocked}
                        activeColor={colors.danger}
                        icon={({ color }) => <ShieldAlert size={16} color={color} />}
                        accessibilityLabel="Block account"
                        onPress={() => toggleBlock(profile.id)}
                      />
                      <NeumorphicButton
                        label={isFollowing ? 'Following' : 'Follow'}
                        size="sm"
                        selected={isFollowing}
                        variant={isFollowing ? 'neutral' : 'primary'}
                        onPress={() => toggleFollow(profile.id)}
                      />
                    </>
                  )}
                </View>
              </View>

              <View style={styles.nameLine}>
                <Text style={[styles.displayName, { color: colors.textPrimary }]}>
                  {profile.displayName}
                </Text>
                <VerificationBadge
                  type={profile.verificationType}
                  source={profile.source}
                  organizationAffiliation={profile.organizationAffiliation}
                  verificationNote={profile.verificationNote}
                  size={17}
                />
              </View>
              <Text style={[styles.handle, { color: colors.textSecondary }]}>
                @{profile.username}
                {profile.source === 'live_x' ? ' · External X Account' : ''}
              </Text>

              <Text style={[styles.bio, { color: colors.textPrimary }]}>{profile.bio}</Text>

              {(profile.location || profile.website) && (
                <Text style={[styles.metaLine, { color: colors.textSecondary }]}>
                  {[profile.location, profile.website].filter(Boolean).join(' · ')}
                </Text>
              )}

              <View style={styles.followCounts}>
                <Pressable onPress={() => router.push(`/profile/following?userId=${profile.id}`)}>
                  <Text style={[styles.countText, { color: colors.textSecondary }]}>
                    <Text style={{ color: colors.textPrimary, fontWeight: typography.weight.bold }}>
                      {formatCompactCount(isMe ? followedIds.length : profile.followingCount)}
                    </Text>{' '}
                    Following
                  </Text>
                </Pressable>
                <Pressable onPress={() => router.push(`/profile/followers?userId=${profile.id}`)}>
                  <Text style={[styles.countText, { color: colors.textSecondary }]}>
                    <Text style={{ color: colors.textPrimary, fontWeight: typography.weight.bold }}>
                      {formatCompactCount(isMe ? followerIds.length : profile.followerCount)}
                    </Text>{' '}
                    Followers
                  </Text>
                </Pressable>
              </View>

              {/* Profile tabs */}
              <View style={[styles.tabsRow, { borderBottomColor: colors.borderSubtle }]}>
                {(
                  [
                    ['posts', 'Posts'],
                    ['replies', 'Replies'],
                    ['media', 'Media'],
                    ...(isMe ? ([['likes', 'Likes']] as const) : []),
                  ] as const
                ).map(([key, label]) => (
                  <NeumorphicTab
                    key={key}
                    size="sm"
                    label={label}
                    selected={tab === key}
                    onPress={() => setTab(key)}
                  />
                ))}
              </View>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <PostCard
            item={{
              post: item,
              author: profile,
              isRecommended: false,
              isBlurredByFilter: false,
            }}
          />
        )}
        ListEmptyComponent={
          isBlocked ? (
            <EmptyState
              title="Account blocked"
              description="You blocked this account. Unblock to view their posts."
              actionLabel="Unblock"
              onAction={() => toggleBlock(profile.id)}
            />
          ) : (
            <EmptyState title="No posts yet" description="Nothing to show in this tab." />
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  cover: {
    width: '100%',
    height: 115,
  },
  profileBody: {
    paddingHorizontal: spacing.base,
  },
  avatarActionsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: -34,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  avatarBorder: {
    borderWidth: 3,
    borderRadius: 42,
  },
  topButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: spacing.xs + 2,
    flex: 1,
  },
  nameLine: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  displayName: {
    fontSize: typography.size.xl,
    fontWeight: typography.weight.bold,
  },
  handle: {
    fontSize: typography.size.sm,
    marginTop: 1,
  },
  bio: {
    fontSize: typography.size.base,
    lineHeight: typography.lineHeight.base,
    marginTop: spacing.sm,
  },
  metaLine: {
    fontSize: typography.size.xs,
    marginTop: spacing.xs + 2,
  },
  followCounts: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginTop: spacing.md,
  },
  countText: {
    fontSize: typography.size.sm,
  },
  tabsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    marginTop: spacing.xs,
  },
});
