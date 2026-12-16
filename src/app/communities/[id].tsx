import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Calendar, Lock, Pin, Plus, Shield } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { NeumorphicButton, NeumorphicChip, NeumorphicTab } from '@/components/neumorphic';
import { PostCard } from '@/components/posts/PostCard';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

type CommunityTab = 'feed' | 'events' | 'members' | 'about';

export default function CommunityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();

  const communities = useTeetarStore((s) => s.communities);
  const joinedCommunityIds = useTeetarStore((s) => s.joinedCommunityIds);
  const posts = useTeetarStore((s) => s.posts);
  const profilesById = useTeetarStore((s) => s.profilesById);
  const toggleJoinCommunity = useTeetarStore((s) => s.toggleJoinCommunity);
  const setCommunityNotificationPref = useTeetarStore((s) => s.setCommunityNotificationPref);

  const [tab, setTab] = useState<CommunityTab>('feed');

  const community = communities.find((c) => c.id === id);
  const isJoined = community ? joinedCommunityIds.includes(community.id) : false;

  const communityPosts = useMemo(() => {
    if (!community) return [];
    const list = posts.filter((p) => p.communityId === community.id);
    return list.sort((a, b) => Number(Boolean(b.isPinnedInCommunity)) - Number(Boolean(a.isPinnedInCommunity)));
  }, [community, posts]);

  if (!community) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <ScreenHeader title="Community" />
        <EmptyState title="Community not found" description="It may have been removed." />
      </View>
    );
  }

  const isPrivateLocked = community.privacy === 'private' && !isJoined;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={community.name}
        subtitle={`${community.memberCount} members · ${community.category}`}
        rightSlot={
          isJoined ? (
            <NeumorphicButton
              label="Post"
              size="sm"
              variant="primary"
              icon={({ color, size }) => <Plus size={size} color={color} />}
              onPress={() => router.push(`/compose?communityId=${community.id}`)}
            />
          ) : null
        }
      />

      <FlatList
        data={tab === 'feed' && !isPrivateLocked ? communityPosts : []}
        keyExtractor={(p) => p.id}
        ListHeaderComponent={
          <View>
            <Image source={{ uri: community.coverUrl }} contentFit="cover" style={styles.cover} />
            <View style={styles.body}>
              <View style={styles.titleRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.name, { color: colors.textPrimary }]}>{community.name}</Text>
                  <Text style={[styles.meta, { color: colors.textSecondary }]}>
                    {community.privacy.toUpperCase()} · {community.memberCount} members
                  </Text>
                </View>
                <NeumorphicButton
                  label={isJoined ? 'Joined' : 'Join'}
                  size="sm"
                  selected={isJoined}
                  variant={isJoined ? 'neutral' : 'primary'}
                  onPress={() => toggleJoinCommunity(community.id)}
                />
              </View>

              <Text style={[styles.desc, { color: colors.textPrimary }]}>{community.description}</Text>

              {isJoined ? (
                <View style={styles.notifRow}>
                  <Text style={[styles.notifLabel, { color: colors.textSecondary }]}>
                    Notifications:
                  </Text>
                  {(['all', 'highlights', 'muted'] as const).map((pref) => (
                    <NeumorphicChip
                      key={pref}
                      size="sm"
                      label={pref}
                      selected={community.notificationPreference === pref}
                      onPress={() => setCommunityNotificationPref(community.id, pref)}
                    />
                  ))}
                </View>
              ) : null}

              <View style={[styles.tabsRow, { borderBottomColor: colors.borderSubtle }]}>
                <NeumorphicTab size="sm" label="Feed" selected={tab === 'feed'} onPress={() => setTab('feed')} />
                <NeumorphicTab
                  size="sm"
                  label={`Events (${community.events.length})`}
                  selected={tab === 'events'}
                  onPress={() => setTab('events')}
                />
                <NeumorphicTab size="sm" label="Members" selected={tab === 'members'} onPress={() => setTab('members')} />
                <NeumorphicTab size="sm" label="Rules" selected={tab === 'about'} onPress={() => setTab('about')} />
              </View>

              {isPrivateLocked ? (
                <View style={[styles.lockBox, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
                  <Lock size={22} color={colors.warning} />
                  <Text style={[styles.lockTitle, { color: colors.textPrimary }]}>Private Community</Text>
                  <Text style={[styles.lockDesc, { color: colors.textSecondary }]}>
                    Protected by Row Level Security policies. Join or request access to view posts and discussions.
                  </Text>
                </View>
              ) : null}

              {tab === 'events' && !isPrivateLocked ? (
                <View style={styles.sectionPad}>
                  <NeumorphicButton
                    label="Open Community Events & RSVP"
                    variant="primary"
                    fullWidth
                    icon={({ color, size }) => <Calendar size={size} color={color} />}
                    onPress={() => router.push(`/communities/${community.id}/events`)}
                  />
                </View>
              ) : null}

              {tab === 'members' && !isPrivateLocked ? (
                <View style={styles.sectionPad}>
                  {community.memberIds.map((uid) => {
                    const p = profilesById[uid];
                    if (!p) return null;
                    const isMod = community.moderatorIds.includes(uid);
                    return (
                      <Pressable
                        key={uid}
                        onPress={() => router.push(`/profile/${uid}`)}
                        style={[styles.memberRow, { borderBottomColor: colors.borderSubtle }]}
                      >
                        <Avatar uri={p.avatarUrl} name={p.displayName} size={38} />
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.memberName, { color: colors.textPrimary }]}>
                            {p.displayName}
                          </Text>
                          <Text style={[styles.memberHandle, { color: colors.textSecondary }]}>
                            @{p.username} {isMod ? '· Moderator' : ''}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}

              {tab === 'about' ? (
                <View style={styles.sectionPad}>
                  <Text style={[styles.aboutHeading, { color: colors.textPrimary }]}>
                    Community Guidelines
                  </Text>
                  {community.guidelines.map((g, i) => (
                    <View key={i} style={styles.ruleRow}>
                      <Shield size={15} color={colors.accent} />
                      <Text style={[styles.ruleText, { color: colors.textSecondary }]}>
                        {i + 1}. {g}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          </View>
        }
        renderItem={({ item }) => {
          const author = profilesById[item.authorId];
          if (!author) return null;
          return (
            <View>
              {item.isPinnedInCommunity ? (
                <View style={styles.pinnedStrip}>
                  <Pin size={12} color={colors.accent} />
                  <Text style={[styles.pinnedText, { color: colors.accent }]}>Pinned discussion</Text>
                </View>
              ) : null}
              <PostCard
                item={{
                  post: item,
                  author,
                  isRecommended: false,
                  isBlurredByFilter: false,
                }}
              />
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  cover: { width: '100%', height: 130 },
  body: { paddingHorizontal: spacing.base, paddingTop: spacing.md, gap: spacing.sm },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  name: { fontSize: typography.size.xl, fontWeight: typography.weight.bold },
  meta: { fontSize: typography.size.xs, marginTop: 2 },
  desc: { fontSize: typography.size.base, lineHeight: typography.lineHeight.base },
  notifRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.xs },
  notifLabel: { fontSize: typography.size.xs, fontWeight: typography.weight.semibold },
  tabsRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  lockBox: { padding: spacing.lg, borderRadius: radii.lg, borderWidth: 1, alignItems: 'center', gap: spacing.xs, marginVertical: spacing.md },
  lockTitle: { fontSize: typography.size.md, fontWeight: typography.weight.bold },
  lockDesc: { fontSize: typography.size.xs, textAlign: 'center' },
  sectionPad: { paddingVertical: spacing.md, gap: spacing.sm },
  memberRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth },
  memberName: { fontSize: typography.size.base, fontWeight: typography.weight.bold },
  memberHandle: { fontSize: typography.size.xs },
  aboutHeading: { fontSize: typography.size.md, fontWeight: typography.weight.bold },
  ruleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  ruleText: { fontSize: typography.size.sm, flex: 1 },
  pinnedStrip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: spacing.base, paddingTop: spacing.sm },
  pinnedText: { fontSize: 11, fontWeight: typography.weight.bold },
});
