import { router } from 'expo-router';
import { Feather, SlidersHorizontal } from 'lucide-react-native';
import React, { useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FeedSettingsContent } from '@/components/feed/FeedSettingsSheet';
import {
  NeumorphicButton,
  NeumorphicFAB,
  NeumorphicIconButton,
  NeumorphicTab,
} from '@/components/neumorphic';
import { PostCard } from '@/components/posts/PostCard';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState, PostSkeleton } from '@/components/ui/EmptyState';
import { FeedPostView, computeFeed } from '@/features/feed/feedEngine';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { brandConfig } from '@/theme/brand';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { FeedTabKey } from '@/types';

const FEED_TABS: { key: FeedTabKey; label: string }[] = [
  { key: 'following', label: 'Following' },
  { key: 'for_you', label: 'For You' },
  { key: 'discover', label: 'Discover' },
  { key: 'communities', label: 'Communities' },
  { key: 'custom', label: 'Custom' },
];

const PAGE_SIZE = 20;

export default function HomeTimelineScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<FeedPostView>>(null);

  const auth = useTeetarStore((s) => s.auth);
  const profilesById = useTeetarStore((s) => s.profilesById);
  const posts = useTeetarStore((s) => s.posts);
  const followedIds = useTeetarStore((s) => s.followedIds);
  const blockedIds = useTeetarStore((s) => s.blockedIds);
  const mutedIds = useTeetarStore((s) => s.mutedIds);
  const joinedCommunityIds = useTeetarStore((s) => s.joinedCommunityIds);
  const viewedPostIds = useTeetarStore((s) => s.viewedPostIds);
  const feedPreferences = useTeetarStore((s) => s.feedPreferences);
  const contentFilters = useTeetarStore((s) => s.contentFilters);
  const mutedKeywords = useTeetarStore((s) => s.mutedKeywords);
  const hiddenTopicIds = useTeetarStore((s) => s.hiddenTopicIds);
  const adPreferences = useTeetarStore((s) => s.adPreferences);
  const topicFeedbackScores = useTeetarStore((s) => s.topicFeedbackScores);
  const conversationQuality = useTeetarStore((s) => s.conversationQuality);
  const apiBudget = useTeetarStore((s) => s.apiBudget);

  const setDrawerOpen = useTeetarStore((s) => s.setDrawerOpen);
  const updateFeedPreferences = useTeetarStore((s) => s.updateFeedPreferences);

  const [refreshing, setRefreshing] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
  const [feedSheetOpen, setFeedSheetOpen] = useState(false);

  const me = profilesById[auth.currentUserId];

  const feedResult = useMemo(
    () =>
      computeFeed({
        posts,
        profilesById,
        currentUserId: auth.currentUserId,
        followedIds,
        blockedIds,
        mutedIds,
        joinedCommunityIds,
        viewedPostIds,
        userInterests: me?.interests ?? [],
        feedPreferences,
        contentFilters,
        mutedKeywords,
        hiddenTopicIds,
        adPreferences,
        topicFeedbackScores,
      }),
    [
      posts,
      profilesById,
      auth.currentUserId,
      followedIds,
      blockedIds,
      mutedIds,
      joinedCommunityIds,
      viewedPostIds,
      me?.interests,
      feedPreferences,
      contentFilters,
      mutedKeywords,
      hiddenTopicIds,
      adPreferences,
      topicFeedbackScores,
    ]
  );

  const pagedItems = useMemo(
    () => feedResult.items.slice(0, visibleLimit),
    [feedResult.items, visibleLimit]
  );

  const handleRefresh = () => {
    setRefreshing(true);
    setVisibleLimit(PAGE_SIZE);
    setTimeout(() => setRefreshing(false), 350);
  };

  const handleLoadMore = () => {
    if (visibleLimit < feedResult.items.length) {
      setVisibleLimit((prev) => prev + PAGE_SIZE);
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {/* Sticky Top Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + spacing.xs,
            backgroundColor: colors.background,
            borderBottomColor: colors.borderSubtle,
          },
        ]}
      >
        <View style={styles.topRow}>
          <Pressable
            onPress={() => setDrawerOpen(true)}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel="Open profile navigation drawer"
          >
            <Avatar uri={me?.avatarUrl} name={me?.displayName ?? 'User'} size={34} />
          </Pressable>

          <Pressable
            onPress={() => listRef.current?.scrollToOffset({ offset: 0, animated: true })}
            style={styles.wordmarkWrap}
            accessibilityRole="button"
            accessibilityLabel="Scroll to top"
          >
            <Text style={[styles.wordmark, { color: colors.textPrimary }]}>
              {brandConfig.wordmarkText}
            </Text>
            <View
              style={[
                styles.modePill,
                {
                  backgroundColor: apiBudget.integrationEnabled
                    ? colors.infoSoft
                    : colors.backgroundSecondary,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.modePillText,
                  { color: apiBudget.integrationEnabled ? colors.info : colors.demoBadge },
                ]}
              >
                {apiBudget.integrationEnabled ? 'LIVE X + NATIVE' : 'DEMO MODE'}
              </Text>
            </View>
          </Pressable>

          <NeumorphicIconButton
            size="sm"
            elevation={2}
            icon={({ color }) => <SlidersHorizontal size={17} color={color} />}
            accessibilityLabel="Open feed preferences and algorithm slider"
            onPress={() => setFeedSheetOpen(true)}
          />
        </View>

        {/* Horizontally scrollable Feed Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.feedTabsRow}
        >
          {FEED_TABS.map((tab) => (
            <NeumorphicTab
              key={tab.key}
              size="sm"
              label={tab.label}
              selected={feedPreferences.activeFeed === tab.key}
              onPress={() => {
                updateFeedPreferences({ activeFeed: tab.key });
                setVisibleLimit(PAGE_SIZE);
              }}
            />
          ))}
        </ScrollView>

        {/* Transparent Feed Composition indicator */}
        <Pressable
          onPress={() => setFeedSheetOpen(true)}
          style={[
            styles.compositionStrip,
            { backgroundColor: colors.backgroundSecondary, borderTopColor: colors.borderSubtle },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Adjust algorithm control slider"
        >
          <Text numberOfLines={1} style={[styles.compositionText, { color: colors.textSecondary }]}>
            {feedPreferences.activeFeed === 'following' && feedPreferences.algorithmRatio === 0
              ? `Following only · Chronological (${feedResult.composition.followedCount} posts)`
              : `Mix: ${feedResult.composition.actualRecommendedPct}% recommended · ${
                  100 - feedResult.composition.actualRecommendedPct
                }% followed (Slider ${feedPreferences.algorithmRatio}%)`}
          </Text>
          <Text style={[styles.adjustText, { color: colors.accent }]}>Adjust</Text>
        </Pressable>
      </View>

      {/* Virtualised Timeline */}
      {refreshing ? (
        <View>
          <PostSkeleton />
          <PostSkeleton />
          <PostSkeleton />
        </View>
      ) : (
        <FlatList
          ref={listRef}
          data={pagedItems}
          keyExtractor={(item) => item.post.id}
          renderItem={({ item }) => (
            <PostCard
              item={item}
              hidePublicCounts={
                conversationQuality.enabled && conversationQuality.hidePublicEngagementCounts
              }
            />
          )}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.accent}
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          windowSize={7}
          removeClippedSubviews
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <EmptyState
              title="No posts match your current filters"
              description="Adjust your Algorithm Control Slider, Content Preferences, or switch feed tabs."
              actionLabel="Open Feed Settings"
              onAction={() => setFeedSheetOpen(true)}
            />
          }
        />
      )}

      {/* Prominent Level 3 Neumorphic Floating Compose Button */}
      <View style={[styles.fabWrap, { bottom: spacing.base }]}>
        <NeumorphicFAB
          elevation={3}
          icon={({ color, size }) => <Feather size={size} color={color} />}
          accessibilityLabel="Compose new post"
          onPress={() => router.push('/compose')}
        />
      </View>

      {/* Feed Preferences & Algorithm Slider Bottom Sheet */}
      <Modal
        visible={feedSheetOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setFeedSheetOpen(false)}
      >
        <View style={styles.sheetOverlay}>
          <Pressable style={styles.sheetBackdrop} onPress={() => setFeedSheetOpen(false)} />
          <View
            style={[
              styles.sheetCard,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                paddingBottom: insets.bottom + spacing.md,
              },
            ]}
          >
            <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>
                Feed Control & Preferences
              </Text>
              <NeumorphicButton
                label="Done"
                size="sm"
                variant="primary"
                onPress={() => setFeedSheetOpen(false)}
              />
            </View>
            <FeedSettingsContent
              composition={feedResult.composition}
              onClose={() => setFeedSheetOpen(false)}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.xs + 2,
  },
  wordmarkWrap: {
    alignItems: 'center',
    gap: 2,
  },
  wordmark: {
    fontSize: typography.size.xl,
    fontWeight: typography.weight.extrabold,
    letterSpacing: -0.6,
  },
  modePill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 1,
    borderRadius: radii.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  modePillText: {
    fontSize: 9,
    fontWeight: typography.weight.bold,
    letterSpacing: 0.4,
  },
  feedTabsRow: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.xs + 2,
    gap: spacing.sm,
  },
  compositionStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.xs + 2,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  compositionText: {
    fontSize: typography.size.xs,
    flex: 1,
    marginRight: spacing.sm,
  },
  adjustText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.bold,
  },
  listContent: {
    paddingBottom: 92,
  },
  fabWrap: {
    position: 'absolute',
    right: spacing.base,
  },
  sheetOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.48)',
  },
  sheetBackdrop: {
    flex: 1,
  },
  sheetCard: {
    maxHeight: '86%',
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    borderTopWidth: 1,
    paddingHorizontal: spacing.base,
    paddingTop: spacing.sm,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: spacing.sm,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  sheetTitle: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
  },
});
