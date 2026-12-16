import { ApiBudgetStatus, ApiUsageLog, Post, Profile } from '@/types';
import { xApiFeedResponseSchema } from '@/validators/schemas';
import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient';

export const isClientXFeedFlagEnabled =
  process.env.EXPO_PUBLIC_ENABLE_X_FEED === 'true';

export interface XFeedFetchResult {
  ok: boolean;
  posts: Post[];
  profiles: Profile[];
  nextToken?: string | null;
  errorCode?:
    | 'integration_disabled'
    | 'supabase_not_configured'
    | 'budget_exhausted'
    | 'rate_limited'
    | 'invalid_credentials'
    | 'network_error';
  message: string;
}

const MAX_POSTS_PER_REQUEST = 10;

export function estimateXRequestCostUsd(requestedPosts: number): number {
  const capped = Math.min(MAX_POSTS_PER_REQUEST, Math.max(1, requestedPosts));
  // Conservative estimated per-post + author read overhead ($0.005 / post + $0.002 author lookup)
  return Number((capped * 0.007).toFixed(4));
}

export function canSpendXBudget(
  budget: ApiBudgetStatus,
  requestedPosts: number
): { allowed: boolean; reason?: string; estimatedCostUsd: number } {
  const estimatedCostUsd = estimateXRequestCostUsd(requestedPosts);

  if (!budget.integrationEnabled) {
    return {
      allowed: false,
      reason: 'Live X integration is disabled. Using Demo Mode and Teetar-native feeds.',
      estimatedCostUsd,
    };
  }
  if (budget.dailyBudgetUsd <= 0) {
    return {
      allowed: false,
      reason: 'Daily X API budget is set to $0.00. Paid requests are blocked.',
      estimatedCostUsd,
    };
  }
  if (budget.requestsUsedToday >= budget.dailyRequestLimit) {
    return {
      allowed: false,
      reason: `Daily request limit (${budget.dailyRequestLimit}) reached.`,
      estimatedCostUsd,
    };
  }
  if (budget.estimatedSpendTodayUsd + estimatedCostUsd > budget.dailyBudgetUsd) {
    return {
      allowed: false,
      reason: 'Estimated request cost exceeds remaining application daily budget.',
      estimatedCostUsd,
    };
  }
  return { allowed: true, estimatedCostUsd };
}

export function normaliseMockOrLiveXPayload(raw: unknown): {
  posts: Post[];
  profiles: Profile[];
  nextToken?: string | null;
} {
  const parsed = xApiFeedResponseSchema.parse(raw);
  const profiles: Profile[] = [];
  const posts: Post[] = [];

  for (const item of parsed.posts) {
    const profileId = `x_user_${item.author.externalUserId}`;
    profiles.push({
      id: profileId,
      username: item.author.username,
      displayName: item.author.displayName,
      bio: 'External X account (source attribution preserved).',
      avatarUrl: item.author.avatarUrl ?? '',
      verificationType: 'none', // Never assign fictional Teetar verification to real X accounts
      role: 'user',
      followerCount: 0,
      followingCount: 0,
      postsCount: 0,
      joinedAt: item.createdAt,
      interests: [],
      preferredLanguages: ['en'],
      source: 'live_x',
      externalUserId: item.author.externalUserId,
      externalProfileUrl: `https://x.com/${item.author.username}`,
    });

    posts.push({
      id: `x_post_${item.externalPostId}`,
      authorId: profileId,
      text: item.text,
      media: [],
      categoryTags: [],
      classificationConfidence: 'unclassified',
      language: 'en',
      hashtags: [],
      mentions: [],
      createdAt: item.createdAt,
      likeCount: item.metrics?.likeCount ?? 0,
      replyCount: item.metrics?.replyCount ?? 0,
      repostCount: item.metrics?.repostCount ?? 0,
      bookmarkCount: 0,
      viewCount: 0,
      source: 'live_x',
      externalPostId: item.externalPostId,
      externalUrl: item.externalUrl,
    });
  }

  return { posts, profiles, nextToken: parsed.nextToken };
}

export async function fetchAuthorisedXFeed(params: {
  query?: string;
  paginationToken?: string;
  budget: ApiBudgetStatus;
  onLog: (log: ApiUsageLog) => void;
}): Promise<XFeedFetchResult> {
  const requestedPosts = Math.min(MAX_POSTS_PER_REQUEST, params.budget.maxPostsPerRequest);
  const gate = canSpendXBudget(params.budget, requestedPosts);

  if (!gate.allowed) {
    const code = !params.budget.integrationEnabled ? 'integration_disabled' : 'budget_exhausted';
    params.onLog({
      id: `log_${Date.now()}`,
      endpoint: 'x-feed',
      requestedPosts,
      returnedPosts: 0,
      estimatedCostUsd: 0,
      status: code === 'integration_disabled' ? 'blocked_disabled' : 'blocked_budget',
      message: gate.reason ?? 'Request blocked',
      createdAt: new Date().toISOString(),
    });
    return {
      ok: false,
      posts: [],
      profiles: [],
      errorCode: code,
      message: gate.reason ?? 'Live X request blocked by budget protection.',
    };
  }

  const supabase = getSupabaseClient();
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      posts: [],
      profiles: [],
      errorCode: 'supabase_not_configured',
      message: 'Supabase is not configured. Configure .env and Edge Function secrets before enabling Live X Mode.',
    };
  }

  try {
    const { data, error } = await supabase.functions.invoke('x-feed', {
      body: {
        query: params.query ?? 'design systems',
        maxResults: requestedPosts,
        paginationToken: params.paginationToken ?? null,
      },
    });

    if (error) {
      params.onLog({
        id: `log_${Date.now()}`,
        endpoint: 'x-feed',
        requestedPosts,
        returnedPosts: 0,
        estimatedCostUsd: 0,
        status: 'error',
        message: error.message || 'Edge Function invocation failed',
        createdAt: new Date().toISOString(),
      });
      return {
        ok: false,
        posts: [],
        profiles: [],
        errorCode: 'network_error',
        message: error.message || 'Unable to reach x-feed Edge Function.',
      };
    }

    const normalised = normaliseMockOrLiveXPayload(data);
    params.onLog({
      id: `log_${Date.now()}`,
      endpoint: 'x-feed',
      requestedPosts,
      returnedPosts: normalised.posts.length,
      estimatedCostUsd: gate.estimatedCostUsd,
      status: 'success',
      message: `Retrieved ${normalised.posts.length} attributed posts via x-feed.`,
      createdAt: new Date().toISOString(),
    });
    return {
      ok: true,
      posts: normalised.posts,
      profiles: normalised.profiles,
      nextToken: normalised.nextToken,
      message: 'Retrieved live X posts.',
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    return {
      ok: false,
      posts: [],
      profiles: [],
      errorCode: 'network_error',
      message: msg,
    };
  }
}
