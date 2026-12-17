import { router } from 'expo-router';
import { BookmarkPlus, EyeOff, SlidersHorizontal, Trash2, TrendingUp } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  NeumorphicButton,
  NeumorphicChip,
  NeumorphicIconButton,
  NeumorphicSearchInput,
  NeumorphicTab,
  NeumorphicToggle,
} from '@/components/neumorphic';
import { PostCard } from '@/components/posts/PostCard';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { VerificationBadge } from '@/components/ui/VerificationBadge';
import { ALL_INTERESTS } from '@/demo/seedProfiles';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

type SearchTab = 'posts' | 'people' | 'communities' | 'media';

export default function ExploreScreen() {
  const { colors, getShadows } = useTheme();
  const insets = useSafeAreaInsets();
  const trackStyle = getShadows(2).trackContainer;

  const posts = useTeetarStore((s) => s.posts);
  const profilesById = useTeetarStore((s) => s.profilesById);
  const communities = useTeetarStore((s) => s.communities);
  const blockedIds = useTeetarStore((s) => s.blockedIds);
  const followedIds = useTeetarStore((s) => s.followedIds);
  const trendingTopics = useTeetarStore((s) => s.trendingTopics);
  const hiddenTrendIds = useTeetarStore((s) => s.hiddenTrendIds);
  const recentSearches = useTeetarStore((s) => s.recentSearches);
  const savedSearches = useTeetarStore((s) => s.savedSearches);

  const hideTrend = useTeetarStore((s) => s.hideTrend);
  const addSearchQuery = useTeetarStore((s) => s.addSearchQuery);
  const toggleSavedSearch = useTeetarStore((s) => s.toggleSavedSearch);
  const clearSearchHistory = useTeetarStore((s) => s.clearSearchHistory);
  const toggleFollow = useTeetarStore((s) => s.toggleFollow);

  const [query, setQuery] = useState('');
  const [searchTab, setSearchTab] = useState<SearchTab>('posts');
  const [filterOpen, setFilterOpen] = useState(false);

  // Advanced search filters
  const [onlyFollowed, setOnlyFollowed] = useState(false);
  const [sortBy, setSortBy] = useState<'relevance' | 'recent'>('relevance');
  const [languageFilter, setLanguageFilter] = useState<string>('all');
  const [contentType, setContentType] = useState<'all' | 'image' | 'video' | 'poll'>('all');
  const [minLikes, setMinLikes] = useState<number>(0);

  const visibleTrends = useMemo(
    () => trendingTopics.filter((t) => !hiddenTrendIds.includes(t.id)),
    [trendingTopics, hiddenTrendIds]
  );

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { posts: [], people: [], communities: [], mediaPosts: [] };

    const blockedSet = new Set(blockedIds);
    const followedSet = new Set(followedIds);

    const matchedPosts = posts
      .filter((p) => {
        if (blockedSet.has(p.authorId) || p.isSponsored) return false;
        const author = profilesById[p.authorId];
        if (!author) return false;
        if (onlyFollowed && !followedSet.has(author.id)) return false;
        if (languageFilter !== 'all' && p.language !== languageFilter) return false;
        if (minLikes > 0 && p.likeCount < minLikes) return false;
        if (contentType === 'image' && !p.media.some((m) => m.type === 'image')) return false;
        if (contentType === 'video' && !p.media.some((m) => m.type === 'video')) return false;
        if (contentType === 'poll' && !p.poll) return false;

        const cleanQ = q.replace(/^#/, '');
        return (
          p.text.toLowerCase().includes(q) ||
          p.hashtags.some((h) => h.toLowerCase().includes(cleanQ)) ||
          p.categoryTags.some((c) => c.toLowerCase().includes(cleanQ)) ||
          author.username.toLowerCase().includes(cleanQ) ||
          author.displayName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'recent') {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        return b.likeCount + b.replyCount - (a.likeCount + a.replyCount);
      });

    const matchedPeople = Object.values(profilesById).filter((p) => {
      if (blockedSet.has(p.id)) return false;
      return (
        p.displayName.toLowerCase().includes(q) ||
        p.username.toLowerCase().includes(q) ||
        p.bio.toLowerCase().includes(q)
      );
    });

    const matchedCommunities = communities.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );

    const mediaPosts = matchedPosts.filter((p) => p.media.length > 0);

    return { posts: matchedPosts, people: matchedPeople, communities: matchedCommunities, mediaPosts };
  }, [
    query,
    posts,
    profilesById,
    communities,
    blockedIds,
    followedIds,
    onlyFollowed,
    languageFilter,
    minLikes,
    contentType,
    sortBy,
  ]);

  const isSearching = query.trim().length > 0;
  const isSaved = savedSearches.includes(query.trim());

  const runSearch = (term: string) => {
    setQuery(term);
    addSearchQuery(term);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + spacing.xs,
            borderBottomColor: colors.borderSubtle,
            backgroundColor: colors.background,
          },
        ]}
      >
        <View style={styles.searchRow}>
          <NeumorphicSearchInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => addSearchQuery(query)}
            placeholder="Search posts, #tags, people, communities"
          />
          {isSearching ? (
            <NeumorphicIconButton
              size="md"
              elevation={2}
              selected={isSaved}
              icon={({ color }) => <BookmarkPlus size={18} color={color} />}
              accessibilityLabel="Save search query"
              onPress={() => toggleSavedSearch(query)}
            />
          ) : null}
          <NeumorphicIconButton
            size="md"
            elevation={2}
            icon={({ color }) => <SlidersHorizontal size={18} color={color} />}
            accessibilityLabel="Advanced search filters"
            onPress={() => setFilterOpen(true)}
          />
        </View>

        {isSearching ? (
          <View style={[styles.segmentedTrackWrap, trackStyle]}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tabsRow}
            >
              {(
                [
                  ['posts', `Posts (${searchResults.posts.length})`],
                  ['people', `People (${searchResults.people.length})`],
                  ['communities', `Communities (${searchResults.communities.length})`],
                  ['media', `Media (${searchResults.mediaPosts.length})`],
                ] as const
              ).map(([key, label]) => (
                <NeumorphicTab
                  key={key}
                  size="sm"
                  label={label}
                  selected={searchTab === key}
                  onPress={() => setSearchTab(key)}
                />
              ))}
            </ScrollView>
          </View>
        ) : null}
      </View>

      {!isSearching ? (
        <ScrollView contentContainerStyle={styles.exploreBody}>
          {/* Saved & Recent Searches */}
          {savedSearches.length > 0 ? (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                Saved Searches
              </Text>
              <View style={styles.chipRow}>
                {savedSearches.map((item) => (
                  <NeumorphicChip
                    key={item}
                    label={item}
                    selected
                    onPress={() => runSearch(item)}
                  />
                ))}
              </View>
            </View>
          ) : null}

          {recentSearches.length > 0 ? (
            <View style={styles.section}>
              <View style={styles.rowBetween}>
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  Recent Searches
                </Text>
                <Pressable onPress={clearSearchHistory} style={styles.clearLink}>
                  <Trash2 size={14} color={colors.textMuted} />
                  <Text style={[styles.clearText, { color: colors.textMuted }]}>Clear</Text>
                </Pressable>
              </View>
              <View style={styles.chipRow}>
                {recentSearches.map((item) => (
                  <NeumorphicChip key={item} label={item} onPress={() => runSearch(item)} />
                ))}
              </View>
            </View>
          ) : null}

          {/* Trending Topics (Explicitly labelled Demo Data) */}
          <View style={styles.section}>
            <View style={styles.rowBetween}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                Trending Topics
              </Text>
              <Text style={[styles.demoNote, { color: colors.demoBadge }]}>
                Demo Dataset · Grouped
              </Text>
            </View>
            {visibleTrends.map((trend) => (
              <Pressable
                key={trend.id}
                onPress={() => runSearch(trend.topic)}
                style={[
                  styles.trendRow,
                  { borderBottomColor: colors.borderSubtle },
                ]}
              >
                <View style={styles.trendMain}>
                  <View style={styles.trendTop}>
                    <TrendingUp size={14} color={colors.accent} />
                    <Text style={[styles.trendCat, { color: colors.textSecondary }]}>
                      {trend.category} · {trend.region}
                    </Text>
                  </View>
                  <Text style={[styles.trendTopic, { color: colors.textPrimary }]}>
                    {trend.topic}
                  </Text>
                  <Text style={[styles.trendDesc, { color: colors.textSecondary }]}>
                    {trend.explanation}
                  </Text>
                  <Text style={[styles.trendVol, { color: colors.textMuted }]}>
                    {trend.postVolume.toLocaleString()} posts (demo metric)
                  </Text>
                </View>
                <NeumorphicIconButton
                  size="sm"
                  elevation={1}
                  icon={({ color }) => <EyeOff size={15} color={color} />}
                  accessibilityLabel={`Hide trend ${trend.topic}`}
                  onPress={() => hideTrend(trend.id)}
                />
              </Pressable>
            ))}
          </View>

          {/* Interest Categories */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Browse by Topic
            </Text>
            <View style={styles.chipRow}>
              {ALL_INTERESTS.map((cat) => (
                <NeumorphicChip
                  key={cat}
                  label={cat}
                  size="sm"
                  onPress={() => runSearch(cat)}
                />
              ))}
            </View>
          </View>

          {/* Suggested Smaller Communities */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Suggested Smaller Communities
            </Text>
            {communities
              .slice()
              .sort((a, b) => a.memberCount - b.memberCount)
              .slice(0, 4)
              .map((c) => (
                <Pressable
                  key={c.id}
                  onPress={() => router.push(`/communities/${c.id}`)}
                  style={[
                    styles.commCard,
                    { backgroundColor: colors.backgroundSecondary, borderColor: colors.borderSubtle },
                  ]}
                >
                  <Text style={[styles.commTitle, { color: colors.textPrimary }]}>{c.name}</Text>
                  <Text numberOfLines={2} style={[styles.commDesc, { color: colors.textSecondary }]}>
                    {c.description}
                  </Text>
                  <Text style={[styles.commMeta, { color: colors.textMuted }]}>
                    {c.category} · {c.memberCount} members · {c.privacy}
                  </Text>
                </Pressable>
              ))}
          </View>
        </ScrollView>
      ) : searchTab === 'posts' || searchTab === 'media' ? (
        <FlatList
          data={searchTab === 'media' ? searchResults.mediaPosts : searchResults.posts}
          keyExtractor={(p) => p.id}
          renderItem={({ item }) => {
            const author = profilesById[item.authorId];
            if (!author) return null;
            return (
              <PostCard
                item={{
                  post: item,
                  author,
                  isRecommended: false,
                  isBlurredByFilter: false,
                }}
              />
            );
          }}
          ListEmptyComponent={
            <EmptyState
              title="No matching posts"
              description="Try adjusting your search keywords or advanced search filters."
            />
          }
        />
      ) : searchTab === 'people' ? (
        <FlatList
          data={searchResults.people}
          keyExtractor={(p) => p.id}
          renderItem={({ item }) => {
            const isFollowing = followedIds.includes(item.id);
            return (
              <Pressable
                onPress={() => router.push(`/profile/${item.id}`)}
                style={[styles.personRow, { borderBottomColor: colors.borderSubtle }]}
              >
                <Avatar uri={item.avatarUrl} name={item.displayName} size={44} />
                <View style={styles.personInfo}>
                  <View style={styles.nameRow}>
                    <Text style={[styles.personName, { color: colors.textPrimary }]}>
                      {item.displayName}
                    </Text>
                    <VerificationBadge type={item.verificationType} source={item.source} />
                  </View>
                  <Text style={[styles.personHandle, { color: colors.textSecondary }]}>
                    @{item.username}
                  </Text>
                  <Text numberOfLines={2} style={[styles.personBio, { color: colors.textSecondary }]}>
                    {item.bio}
                  </Text>
                </View>
                <NeumorphicButton
                  label={isFollowing ? 'Following' : 'Follow'}
                  size="sm"
                  selected={isFollowing}
                  variant={isFollowing ? 'neutral' : 'primary'}
                  onPress={() => toggleFollow(item.id)}
                />
              </Pressable>
            );
          }}
          ListEmptyComponent={
            <EmptyState title="No people found" description="Try another name or username." />
          }
        />
      ) : (
        <FlatList
          data={searchResults.communities}
          keyExtractor={(c) => c.id}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push(`/communities/${item.id}`)}
              style={[styles.personRow, { borderBottomColor: colors.borderSubtle }]}
            >
              <View style={styles.personInfo}>
                <Text style={[styles.personName, { color: colors.textPrimary }]}>{item.name}</Text>
                <Text style={[styles.personHandle, { color: colors.textSecondary }]}>
                  {item.category} · {item.memberCount} members · {item.privacy}
                </Text>
                <Text numberOfLines={2} style={[styles.personBio, { color: colors.textSecondary }]}>
                  {item.description}
                </Text>
              </View>
            </Pressable>
          )}
          ListEmptyComponent={
            <EmptyState title="No communities found" description="Try a different topic keyword." />
          }
        />
      )}

      {/* Advanced Search Filters Modal */}
      <Modal
        visible={filterOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setFilterOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable style={{ flex: 1 }} onPress={() => setFilterOpen(false)} />
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                paddingBottom: insets.bottom + spacing.lg,
              },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
              Advanced Search Filters
            </Text>

            <NeumorphicToggle
              label="Followed accounts only"
              value={onlyFollowed}
              onValueChange={setOnlyFollowed}
            />

            <Text style={[styles.filterLabel, { color: colors.textPrimary }]}>Sort order</Text>
            <View style={styles.chipRow}>
              <NeumorphicChip
                label="Relevance"
                selected={sortBy === 'relevance'}
                onPress={() => setSortBy('relevance')}
              />
              <NeumorphicChip
                label="Most recent"
                selected={sortBy === 'recent'}
                onPress={() => setSortBy('recent')}
              />
            </View>

            <Text style={[styles.filterLabel, { color: colors.textPrimary }]}>Content type</Text>
            <View style={styles.chipRow}>
              {(['all', 'image', 'video', 'poll'] as const).map((t) => (
                <NeumorphicChip
                  key={t}
                  label={t.charAt(0).toUpperCase() + t.slice(1)}
                  selected={contentType === t}
                  onPress={() => setContentType(t)}
                />
              ))}
            </View>

            <Text style={[styles.filterLabel, { color: colors.textPrimary }]}>Language</Text>
            <View style={styles.chipRow}>
              {[
                ['all', 'Any'],
                ['en', 'English'],
                ['es', 'Spanish'],
              ].map(([code, label]) => (
                <NeumorphicChip
                  key={code}
                  label={label}
                  selected={languageFilter === code}
                  onPress={() => setLanguageFilter(code)}
                />
              ))}
            </View>

            <Text style={[styles.filterLabel, { color: colors.textPrimary }]}>Minimum likes</Text>
            <View style={styles.chipRow}>
              {[0, 50, 200].map((val) => (
                <NeumorphicChip
                  key={val}
                  label={val === 0 ? 'Any' : `${val}+ likes`}
                  selected={minLikes === val}
                  onPress={() => setMinLikes(val)}
                />
              ))}
            </View>

            <View style={{ marginTop: spacing.sm }}>
              <NeumorphicButton
                label="Apply filters"
                variant="primary"
                fullWidth
                onPress={() => setFilterOpen(false)}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  segmentedTrackWrap: {
    borderRadius: radii.pill,
    padding: 3,
    overflow: 'hidden',
  },
  tabsRow: {
    gap: spacing.xs + 2,
  },
  exploreBody: {
    padding: spacing.base,
    gap: spacing.lg,
    paddingBottom: spacing['2xl'],
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  clearLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  clearText: {
    fontSize: typography.size.xs,
  },
  demoNote: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
  },
  trendMain: {
    flex: 1,
    gap: 2,
  },
  trendTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  trendCat: {
    fontSize: typography.size.xs,
  },
  trendTopic: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
  },
  trendDesc: {
    fontSize: typography.size.xs,
    lineHeight: typography.lineHeight.xs,
  },
  trendVol: {
    fontSize: 11,
    marginTop: 2,
  },
  commCard: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 4,
  },
  commTitle: {
    fontSize: typography.size.base,
    fontWeight: typography.weight.bold,
  },
  commDesc: {
    fontSize: typography.size.sm,
  },
  commMeta: {
    fontSize: typography.size.xs,
  },
  personRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.base,
    gap: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  personInfo: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  personName: {
    fontSize: typography.size.base,
    fontWeight: typography.weight.bold,
  },
  personHandle: {
    fontSize: typography.size.xs,
  },
  personBio: {
    fontSize: typography.size.sm,
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.48)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    borderTopWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  modalTitle: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
  },
  filterLabel: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.bold,
  },
});
