import {
  AdPreferences,
  ContentFilterAction,
  ContentFilterCategory,
  FeedPreferences,
  InterestCategory,
  MutedKeyword,
  Post,
  Profile,
  RecommendationMeta,
} from '@/types';

export interface FeedPostView {
  post: Post;
  author: Profile;
  isRecommended: boolean;
  isBlurredByFilter: boolean;
  blurReason?: string;
  recommendationMeta?: RecommendationMeta;
}

export interface FeedCompositionSummary {
  targetRecommendedPct: number;
  actualRecommendedPct: number;
  followedCount: number;
  recommendedCount: number;
  totalCount: number;
  shortfallReason?: string;
}

export interface ComputeFeedInput {
  posts: Post[];
  profilesById: Record<string, Profile>;
  currentUserId: string;
  followedIds: string[];
  blockedIds: string[];
  mutedIds: string[];
  joinedCommunityIds: string[];
  viewedPostIds: string[];
  userInterests: InterestCategory[];
  feedPreferences: FeedPreferences;
  contentFilters: Record<ContentFilterCategory, ContentFilterAction>;
  mutedKeywords: MutedKeyword[];
  hiddenTopicIds: string[];
  adPreferences: AdPreferences;
  topicFeedbackScores: Record<string, number>; // >0 show more, <0 show less
  nowMs?: number;
}

export interface ComputeFeedResult {
  items: FeedPostView[];
  composition: FeedCompositionSummary;
}

export function isKeywordExpired(kw: MutedKeyword, nowMs: number): boolean {
  if (!kw.expiresAt) return false;
  return new Date(kw.expiresAt).getTime() <= nowMs;
}

export function matchesMutedKeyword(post: Post, activeKeywords: MutedKeyword[]): boolean {
  if (activeKeywords.length === 0) return false;
  const textLower = post.text.toLowerCase();
  const hashtagsLower = post.hashtags.map((h) => h.toLowerCase());
  const tagsLower = post.categoryTags.map((t) => t.toLowerCase());

  return activeKeywords.some((kw) => {
    const clean = kw.term.trim().toLowerCase().replace(/^#/, '');
    if (!clean) return false;
    if (kw.matchType === 'hashtag') {
      return hashtagsLower.includes(clean) || textLower.includes(`#${clean}`);
    }
    if (kw.matchType === 'topic') {
      return tagsLower.includes(clean) || textLower.includes(clean);
    }
    if (kw.matchType === 'word') {
      const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`\\b${escaped}\\b`, 'i').test(post.text);
    }
    return textLower.includes(clean);
  });
}

function classifyMediaType(post: Post): 'text' | 'images' | 'videos' | 'polls' {
  if (post.poll) return 'polls';
  if (post.media.some((m) => m.type === 'video')) return 'videos';
  if (post.media.some((m) => m.type === 'image')) return 'images';
  return 'text';
}

function inferRecommendationReason(
  post: Post,
  author: Profile,
  userInterests: InterestCategory[],
  joinedCommunityIds: string[]
): RecommendationMeta {
  if (post.recommendationMeta) {
    return post.recommendationMeta;
  }
  if (post.communityId && joinedCommunityIds.includes(post.communityId)) {
    return {
      reasonCode: 'joined_community',
      reasonLabel: 'From a community you joined',
    };
  }
  const matchingInterest = post.categoryTags.find((tag) =>
    userInterests.some((interest) => interest.toLowerCase() === tag.toLowerCase())
  );
  if (matchingInterest) {
    return {
      reasonCode: 'selected_interest',
      reasonLabel: `You selected ${matchingInterest} as an interest`,
      relatedTopic: matchingInterest,
    };
  }
  return {
    reasonCode: 'followed_topic',
    reasonLabel: `Matches topics discussed by @${author.username}`,
  };
}

export function computeFeed(input: ComputeFeedInput): ComputeFeedResult {
  const nowMs = input.nowMs ?? Date.now();
  const followedSet = new Set(input.followedIds);
  const blockedSet = new Set(input.blockedIds);
  const mutedSet = new Set(input.mutedIds);
  const joinedSet = new Set(input.joinedCommunityIds);
  const viewedSet = new Set(input.viewedPostIds);
  const prioritizedAccountSet = new Set(input.feedPreferences.prioritizedAccountIds);
  const hiddenTopicSet = new Set(input.hiddenTopicIds.map((t) => t.toLowerCase()));

  const activeKeywords = input.mutedKeywords.filter((kw) => !isKeywordExpired(kw, nowMs));

  const organicViews: FeedPostView[] = [];
  const sponsoredPool: FeedPostView[] = [];

  for (const post of input.posts) {
    // Exclude replies from top-level timeline unless they are standalone or self-threads by OP
    if (post.replyToPostId && post.rootPostId && post.replyToPostId !== post.id) {
      continue;
    }

    const author = input.profilesById[post.authorId];
    if (!author) continue;

    // 1. Exclude blocked & muted accounts before ranking
    if (blockedSet.has(author.id) || mutedSet.has(author.id)) {
      continue;
    }

    // Separate sponsored demo posts (never mixed into live_x or disguised)
    if (post.isSponsored) {
      if (
        input.adPreferences.frequency === 'off' ||
        input.adPreferences.hiddenAdIds.includes(post.id) ||
        input.adPreferences.reportedAdIds.includes(post.id)
      ) {
        continue;
      }
      const adCat = post.adMetadata?.category ?? 'Technology';
      if (
        input.adPreferences.allowedCategories.length > 0 &&
        !input.adPreferences.allowedCategories.includes(adCat)
      ) {
        continue;
      }
      sponsoredPool.push({
        post,
        author,
        isRecommended: false,
        isBlurredByFilter: false,
      });
      continue;
    }

    // 2. Hidden topics & muted keywords
    const hasHiddenTopic =
      post.categoryTags.some((t) => hiddenTopicSet.has(t.toLowerCase())) ||
      post.hashtags.some((h) => hiddenTopicSet.has(h.toLowerCase()));
    if (hasHiddenTopic) continue;
    if (matchesMutedKeyword(post, activeKeywords)) continue;

    // 3. Smart Content Filters
    let shouldHide = false;
    let isBlurredByFilter = false;
    let blurReason: string | undefined;
    let lessWeight = 1;

    for (const tag of post.categoryTags) {
      const action = input.contentFilters[tag] ?? input.contentFilters[tag.toLowerCase()];
      if (action === 'hide') {
        shouldHide = true;
        break;
      }
      if (action === 'blur') {
        isBlurredByFilter = true;
        blurReason = `Blurred by Content Preference: ${tag}`;
      }
      if (action === 'less') {
        lessWeight = Math.min(lessWeight, 0.25);
      }
    }
    if (shouldHide) continue;

    // 4. Advanced feed preferences
    if (input.feedPreferences.hideReposts && post.repostedPostId) continue;
    if (input.feedPreferences.hideQuotePosts && post.quotedPostId) continue;
    if (input.feedPreferences.hideViewedPosts && viewedSet.has(post.id)) continue;

    if (
      input.feedPreferences.languages.length > 0 &&
      !input.feedPreferences.languages.includes(post.language)
    ) {
      continue;
    }

    const mediaKind = classifyMediaType(post);
    if (!input.feedPreferences.mediaFilters[mediaKind]) continue;

    const isFollowed = followedSet.has(author.id) || author.id === input.currentUserId;
    const isRecommended = !isFollowed;

    if (isRecommended && input.feedPreferences.hideRecommendedPosts) {
      continue;
    }

    // Exclude spam-suspected posts from recommendations if weight penalized
    if (isRecommended && post.isSpamSuspected && lessWeight < 1) {
      continue;
    }

    organicViews.push({
      post,
      author,
      isRecommended,
      isBlurredByFilter,
      blurReason,
      recommendationMeta: isRecommended
        ? inferRecommendationReason(post, author, input.userInterests, input.joinedCommunityIds)
        : undefined,
    });
  }

  // Score function using explicit user preferences over passive engagement
  const scoreView = (view: FeedPostView): number => {
    let score = 0;
    const ageHours = Math.max(0.25, (nowMs - new Date(view.post.createdAt).getTime()) / 3_600_000);
    score += 100 / (1 + ageHours * 0.35);

    if (prioritizedAccountSet.has(view.author.id)) score += 90;
    if (view.post.communityId && joinedSet.has(view.post.communityId)) score += 35;

    for (const tag of view.post.categoryTags) {
      if (input.userInterests.some((i) => i.toLowerCase() === tag.toLowerCase())) {
        score += 32;
      }
      if (
        input.feedPreferences.prioritizedInterests.some(
          (i) => i.toLowerCase() === tag.toLowerCase()
        )
      ) {
        score += 45;
      }
      const feedback = input.topicFeedbackScores[tag.toLowerCase()] ?? 0;
      score += feedback * 25;
      if (input.contentFilters[tag] === 'less' || input.contentFilters[tag.toLowerCase()] === 'less') {
        score *= 0.25;
      }
    }

    if (view.post.isSpamSuspected) score -= 80;
    return score;
  };

  const sortChronological = (a: FeedPostView, b: FeedPostView) =>
    new Date(b.post.createdAt).getTime() - new Date(a.post.createdAt).getTime();

  const sortByExplicitPreference = (a: FeedPostView, b: FeedPostView) =>
    scoreView(b) - scoreView(a);

  const tab = input.feedPreferences.activeFeed;
  const targetRatio = input.feedPreferences.hideRecommendedPosts
    ? 0
    : input.feedPreferences.algorithmRatio;

  let selectedItems: FeedPostView[] = [];
  let shortfallReason: string | undefined;

  if (tab === 'communities') {
    selectedItems = organicViews
      .filter((v) => v.post.communityId && joinedSet.has(v.post.communityId))
      .sort(input.feedPreferences.chronologicalSort ? sortChronological : sortByExplicitPreference);
  } else if (tab === 'custom') {
    const custom = input.feedPreferences.customFeeds.find(
      (f) => f.id === input.feedPreferences.activeCustomFeedId
    );
    if (custom) {
      selectedItems = organicViews
        .filter((v) => {
          const accountOk =
            custom.accountIds.length === 0 || custom.accountIds.includes(v.author.id);
          const topicOk =
            custom.topics.length === 0 ||
            v.post.categoryTags.some((t) =>
              custom.topics.some((ct) => ct.toLowerCase() === t.toLowerCase())
            );
          const langOk =
            custom.languages.length === 0 || custom.languages.includes(v.post.language);
          const mediaOk = custom.mediaTypes[classifyMediaType(v.post)];
          return accountOk && topicOk && langOk && mediaOk;
        })
        .sort(custom.chronological ? sortChronological : sortByExplicitPreference);
    }
  } else if (tab === 'discover') {
    selectedItems = organicViews
      .filter((v) => !followedSet.has(v.author.id) && v.author.id !== input.currentUserId)
      .sort(input.feedPreferences.chronologicalSort ? sortChronological : sortByExplicitPreference);
  } else {
    // 'following' or 'for_you'
    const followedPool = organicViews
      .filter((v) => !v.isRecommended)
      .sort(input.feedPreferences.chronologicalSort ? sortChronological : sortByExplicitPreference);

    const recommendedPool = organicViews
      .filter((v) => v.isRecommended)
      .sort(input.feedPreferences.chronologicalSort ? sortChronological : sortByExplicitPreference);

    // On 'following' at 0% slider (default), strictly reverse-chronological followed accounts
    const effectiveRatio = tab === 'following' && targetRatio === 0 ? 0 : targetRatio;

    if (effectiveRatio === 0) {
      selectedItems = followedPool;
    } else if (effectiveRatio === 100) {
      selectedItems = recommendedPool.length > 0 ? recommendedPool : followedPool;
      if (recommendedPool.length === 0 && followedPool.length > 0) {
        shortfallReason = 'No eligible discovery posts matched your active filters; showing followed accounts.';
      }
    } else {
      const totalBudget = Math.min(80, organicViews.length);
      const desiredRec = Math.round((totalBudget * effectiveRatio) / 100);
      const desiredFol = Math.max(0, totalBudget - desiredRec);

      const takenFol = followedPool.slice(0, desiredFol);
      const takenRec = recommendedPool.slice(0, desiredRec);

      // Backfill if one pool is smaller than requested target
      if (takenRec.length < desiredRec) {
        const extraFol = followedPool.slice(takenFol.length, takenFol.length + (desiredRec - takenRec.length));
        takenFol.push(...extraFol);
        shortfallReason = `Requested ${effectiveRatio}% recommended posts, but only ${takenRec.length} matched your filters.`;
      } else if (takenFol.length < desiredFol) {
        const extraRec = recommendedPool.slice(takenRec.length, takenRec.length + (desiredFol - takenFol.length));
        takenRec.push(...extraRec);
        shortfallReason = `Fewer followed posts available (${takenFol.length}); backfilled with eligible discovery posts.`;
      }

      if (input.feedPreferences.chronologicalSort) {
        selectedItems = [...takenFol, ...takenRec].sort(sortChronological);
      } else {
        // Interleave proportionally so slider changes are immediately noticeable from the top
        const merged: FeedPostView[] = [];
        let fi = 0;
        let ri = 0;
        const recEvery = effectiveRatio >= 50 ? 1 : Math.max(1, Math.round((100 - effectiveRatio) / effectiveRatio));
        while (fi < takenFol.length || ri < takenRec.length) {
          for (let k = 0; k < recEvery && fi < takenFol.length; k++) {
            merged.push(takenFol[fi++]);
          }
          if (ri < takenRec.length) {
            merged.push(takenRec[ri++]);
          }
          if (fi >= takenFol.length && ri < takenRec.length) {
            merged.push(takenRec[ri++]);
          }
        }
        selectedItems = merged;
      }
    }
  }

  // Reduce repetitive consecutive authors when enabled (except pure chronological Following)
  if (input.feedPreferences.reduceRepetitiveContent && !(tab === 'following' && targetRatio === 0)) {
    const authorCounts = new Map<string, number>();
    selectedItems = selectedItems.filter((item) => {
      const count = authorCounts.get(item.author.id) ?? 0;
      if (count >= 3) return false;
      authorCounts.set(item.author.id, count + 1);
      return true;
    });
  }

  const followedCount = selectedItems.filter((i) => !i.isRecommended).length;
  const recommendedCount = selectedItems.filter((i) => i.isRecommended).length;
  const totalCount = selectedItems.length;
  const actualRecommendedPct =
    totalCount > 0 ? Math.round((recommendedCount / totalCount) * 100) : 0;

  // Insert clearly labelled demo sponsored items at configured cadence (never on live_x)
  const finalItems: FeedPostView[] = [];
  const adEvery =
    input.adPreferences.frequency === 'moderate'
      ? 8
      : input.adPreferences.frequency === 'minimal'
        ? 15
        : 0;

  let adIndex = 0;
  selectedItems.forEach((item, index) => {
    finalItems.push(item);
    if (
      adEvery > 0 &&
      sponsoredPool.length > 0 &&
      (index + 1) % adEvery === 0 &&
      item.post.source !== 'live_x'
    ) {
      finalItems.push(sponsoredPool[adIndex % sponsoredPool.length]);
      adIndex++;
    }
  });

  return {
    items: finalItems,
    composition: {
      targetRecommendedPct: tab === 'discover' ? 100 : tab === 'communities' ? 0 : targetRatio,
      actualRecommendedPct,
      followedCount,
      recommendedCount,
      totalCount,
      shortfallReason,
    },
  };
}
