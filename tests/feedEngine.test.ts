import { computeFeed, isKeywordExpired } from '@/features/feed/feedEngine';
import { INITIAL_FOLLOWED_IDS, SEED_POSTS } from '@/demo/seedData';
import { DEMO_CURRENT_USER_ID, SEED_PROFILES } from '@/demo/seedProfiles';
import { FeedPreferences } from '@/types';

const profilesById = Object.fromEntries(SEED_PROFILES.map((p) => [p.id, p]));

const basePrefs: FeedPreferences = {
  activeFeed: 'following',
  algorithmRatio: 0,
  chronologicalSort: true,
  hideReposts: false,
  hideQuotePosts: false,
  hideSuggestedAccounts: false,
  hideRecommendedPosts: false,
  hideViewedPosts: false,
  languages: [],
  prioritizedAccountIds: [],
  prioritizedInterests: ['Design', 'Technology'],
  mediaFilters: { text: true, images: true, videos: true, polls: true },
  reduceRepetitiveContent: true,
  activeCustomFeedId: 'custom_1',
  customFeeds: [
    {
      id: 'custom_1',
      name: 'Design Only',
      accountIds: [],
      topics: ['Design'],
      languages: ['en'],
      mediaTypes: { text: true, images: true, videos: true, polls: true },
      chronological: true,
    },
  ],
};

describe('Feed Engine & Algorithm Control Slider', () => {
  test('Following feed at 0% returns exclusively followed/own posts in reverse-chronological order', () => {
    const res = computeFeed({
      posts: SEED_POSTS,
      profilesById,
      currentUserId: DEMO_CURRENT_USER_ID,
      followedIds: INITIAL_FOLLOWED_IDS,
      blockedIds: [],
      mutedIds: [],
      joinedCommunityIds: [],
      viewedPostIds: [],
      userInterests: ['Design', 'Technology'],
      feedPreferences: basePrefs,
      contentFilters: {},
      mutedKeywords: [],
      hiddenTopicIds: [],
      adPreferences: { frequency: 'off', allowedCategories: [], hiddenAdIds: [], reportedAdIds: [] },
      topicFeedbackScores: {},
    });

    expect(res.items.length).toBeGreaterThan(0);
    expect(res.items.every((i) => !i.isRecommended)).toBe(true);
    expect(res.composition.actualRecommendedPct).toBe(0);

    for (let i = 1; i < res.items.length; i++) {
      const prev = new Date(res.items[i - 1].post.createdAt).getTime();
      const curr = new Date(res.items[i].post.createdAt).getTime();
      expect(prev).toBeGreaterThanOrEqual(curr);
    }
  });

  test('Moving Algorithm Control Slider to 50% mixes recommended posts into For You feed', () => {
    const res = computeFeed({
      posts: SEED_POSTS,
      profilesById,
      currentUserId: DEMO_CURRENT_USER_ID,
      followedIds: INITIAL_FOLLOWED_IDS,
      blockedIds: ['user_spam_crypto'],
      mutedIds: [],
      joinedCommunityIds: ['comm_design_systems'],
      viewedPostIds: [],
      userInterests: ['Design', 'Technology', 'Science'],
      feedPreferences: { ...basePrefs, activeFeed: 'for_you', algorithmRatio: 50, chronologicalSort: false },
      contentFilters: {},
      mutedKeywords: [],
      hiddenTopicIds: [],
      adPreferences: { frequency: 'off', allowedCategories: [], hiddenAdIds: [], reportedAdIds: [] },
      topicFeedbackScores: {},
    });

    expect(res.composition.recommendedCount).toBeGreaterThan(0);
    expect(res.composition.followedCount).toBeGreaterThan(0);
    expect(res.composition.actualRecommendedPct).toBeGreaterThanOrEqual(20);
  });

  test('Blocked and muted accounts are excluded before ranking', () => {
    const res = computeFeed({
      posts: SEED_POSTS,
      profilesById,
      currentUserId: DEMO_CURRENT_USER_ID,
      followedIds: INITIAL_FOLLOWED_IDS,
      blockedIds: ['user_elena', 'user_spam_crypto'],
      mutedIds: ['user_kenji'],
      joinedCommunityIds: [],
      viewedPostIds: [],
      userInterests: ['Design'],
      feedPreferences: { ...basePrefs, activeFeed: 'for_you', algorithmRatio: 100, chronologicalSort: false },
      contentFilters: {},
      mutedKeywords: [],
      hiddenTopicIds: [],
      adPreferences: { frequency: 'off', allowedCategories: [], hiddenAdIds: [], reportedAdIds: [] },
      topicFeedbackScores: {},
    });

    expect(res.items.some((i) => i.author.id === 'user_elena')).toBe(false);
    expect(res.items.some((i) => i.author.id === 'user_kenji')).toBe(false);
    expect(res.items.some((i) => i.author.id === 'user_spam_crypto')).toBe(false);
  });

  test('Content filters hide and blur matching categories, and temporary keyword mutes expire', () => {
    const nowMs = Date.now();
    const expiredKw = {
      id: 'kw_exp',
      term: 'hydrology',
      matchType: 'word' as const,
      duration: '24h' as const,
      createdAt: new Date(nowMs - 90_000_000).toISOString(),
      expiresAt: new Date(nowMs - 1000).toISOString(),
    };
    expect(isKeywordExpired(expiredKw, nowMs)).toBe(true);

    const res = computeFeed({
      posts: SEED_POSTS,
      profilesById,
      currentUserId: DEMO_CURRENT_USER_ID,
      followedIds: [...INITIAL_FOLLOWED_IDS, 'user_noah_policy', 'user_leo_film'],
      blockedIds: [],
      mutedIds: [],
      joinedCommunityIds: [],
      viewedPostIds: [],
      userInterests: ['Science'],
      feedPreferences: { ...basePrefs, activeFeed: 'following', algorithmRatio: 0 },
      contentFilters: { politics: 'hide', spoilers: 'blur' },
      mutedKeywords: [expiredKw],
      hiddenTopicIds: [],
      adPreferences: { frequency: 'off', allowedCategories: [], hiddenAdIds: [], reportedAdIds: [] },
      topicFeedbackScores: {},
      nowMs,
    });

    expect(res.items.some((i) => i.post.id === 'post_15')).toBe(false); // politics hidden
    const spoilerPost = res.items.find((i) => i.post.id === 'post_16');
    expect(spoilerPost?.isBlurredByFilter).toBe(true);
    expect(res.items.some((i) => i.post.id === 'post_4')).toBe(true); // expired mute no longer hides
  });
});
