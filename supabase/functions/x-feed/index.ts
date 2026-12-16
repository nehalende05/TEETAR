import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return jsonResponse({ error: 'Missing Authorization header' }, 401);
    }

    // 1. Validate authenticated Teetar user
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user },
      error: authErr,
    } = await userClient.auth.getUser();
    if (authErr || !user) {
      return jsonResponse({ error: 'Unauthorised user session' }, 401);
    }

    // 2. Confirm live integration is enabled
    const enabled = Deno.env.get('ENABLE_X_INTEGRATION') === 'true';
    if (!enabled) {
      return jsonResponse(
        {
          error: 'Live X integration is currently disabled. Use Demo Mode or Teetar-native feeds.',
          code: 'integration_disabled',
        },
        403
      );
    }

    // 3 & 4. Validate request parameters and cap maxResults <= X_MAX_POSTS_PER_REQUEST (default 10)
    const body = await req.json().catch(() => ({}));
    const rawQuery = typeof body.query === 'string' && body.query.trim() ? body.query.trim() : 'design systems';
    const maxCap = Number(Deno.env.get('X_MAX_POSTS_PER_REQUEST') ?? '10');
    const requestedPosts = Math.min(maxCap, Math.max(1, Number(body.maxResults ?? maxCap)));
    const paginationToken = typeof body.paginationToken === 'string' ? body.paginationToken : null;

    // 5. Estimate cost and reserve application-wide budget atomically
    const dailyRequestLimit = Number(Deno.env.get('X_DAILY_REQUEST_LIMIT') ?? '10');
    const dailyBudgetUsd = Number(Deno.env.get('X_DAILY_BUDGET_USD') ?? '0');
    const estimatedCostUsd = Number((requestedPosts * 0.007).toFixed(4));

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: reservation, error: reserveErr } = await adminClient.rpc(
      'reserve_x_api_budget',
      {
        p_estimated_cost_usd: estimatedCostUsd,
        p_daily_request_limit: dailyRequestLimit,
        p_daily_budget_usd: dailyBudgetUsd,
      }
    );

    if (reserveErr) {
      return jsonResponse({ error: 'Failed to verify API budget quota.' }, 500);
    }

    const resRow = Array.isArray(reservation) ? reservation[0] : reservation;
    if (!resRow?.allowed) {
      await adminClient.from('api_usage_logs').insert({
        requested_by: user.id,
        endpoint: 'x-feed',
        requested_posts: requestedPosts,
        returned_posts: 0,
        estimated_cost_usd: 0,
        status: 'blocked_budget',
        message: resRow?.reason ?? 'Budget or quota limit reached',
      });
      return jsonResponse(
        { error: resRow?.reason ?? 'Budget exhausted. Switch to Demo Mode.', code: 'budget_exhausted' },
        429
      );
    }

    // 7. Retrieve X bearer token strictly from server-side secrets
    const bearerToken = Deno.env.get('X_BEARER_TOKEN') ?? '';
    if (!bearerToken) {
      return jsonResponse(
        { error: 'X API credentials are not configured on the server.', code: 'missing_credentials' },
        503
      );
    }

    // 8. Make authorised X API v2 request (GET /2/tweets/search/recent)
    const url = new URL('https://api.x.com/2/tweets/search/recent');
    url.searchParams.set('query', `${rawQuery} -is:retweet lang:en`);
    url.searchParams.set('max_results', String(Math.max(10, requestedPosts))); // X API v2 search/recent min is 10
    url.searchParams.set('tweet.fields', 'created_at,public_metrics,author_id');
    url.searchParams.set('expansions', 'author_id');
    url.searchParams.set('user.fields', 'name,username,profile_image_url');
    if (paginationToken) {
      url.searchParams.set('next_token', paginationToken);
    }

    const xRes = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${bearerToken}` },
    });

    if (!xRes.ok) {
      const code =
        xRes.status === 401
          ? 'invalid_credentials'
          : xRes.status === 403
            ? 'insufficient_permissions'
            : xRes.status === 429
              ? 'rate_limited'
              : 'api_error';
      await adminClient.from('api_usage_logs').insert({
        requested_by: user.id,
        endpoint: 'x-feed',
        requested_posts: requestedPosts,
        returned_posts: 0,
        estimated_cost_usd: estimatedCostUsd,
        status: 'error',
        message: `X API returned HTTP ${xRes.status}`,
      });
      return jsonResponse(
        { error: `X API unavailable (HTTP ${xRes.status}). Falling back to Demo Mode recommended.`, code },
        xRes.status
      );
    }

    // 9 & 10. Normalise supported data & preserve attribution
    const payload = await xRes.json();
    const usersById = new Map<string, { id: string; name: string; username: string; profile_image_url?: string }>();
    for (const u of payload?.includes?.users ?? []) {
      usersById.set(u.id, u);
    }

    const normalisedPosts = (payload?.data ?? []).slice(0, requestedPosts).map(
      (t: {
        id: string;
        text: string;
        created_at: string;
        author_id: string;
        public_metrics?: { like_count?: number; reply_count?: number; retweet_count?: number };
      }) => {
        const author = usersById.get(t.author_id);
        return {
          externalPostId: t.id,
          text: t.text,
          createdAt: t.created_at,
          externalUrl: `https://x.com/i/web/status/${t.id}`,
          author: {
            externalUserId: t.author_id,
            username: author?.username ?? 'unknown',
            displayName: author?.name ?? 'X User',
            avatarUrl: author?.profile_image_url ?? '',
          },
          metrics: {
            likeCount: t.public_metrics?.like_count ?? 0,
            replyCount: t.public_metrics?.reply_count ?? 0,
            repostCount: t.public_metrics?.retweet_count ?? 0,
          },
        };
      }
    );

    // Store policy-compliant reference IDs only (no permanent text/media duplication)
    if (normalisedPosts.length > 0) {
      await adminClient.from('external_post_refs').upsert(
        normalisedPosts.map((p: { externalPostId: string; author: { externalUserId: string }; externalUrl: string }) => ({
          external_post_id: p.externalPostId,
          external_author_id: p.author.externalUserId,
          external_url: p.externalUrl,
        }))
      );
    }

    // 12. Record usage log
    await adminClient.from('api_usage_logs').insert({
      requested_by: user.id,
      endpoint: 'x-feed',
      requested_posts: requestedPosts,
      returned_posts: normalisedPosts.length,
      estimated_cost_usd: estimatedCostUsd,
      status: 'success',
      message: `Returned ${normalisedPosts.length} attributed posts.`,
    });

    // 13. Return structured response
    return jsonResponse({
      source: 'live_x',
      posts: normalisedPosts,
      nextToken: payload?.meta?.next_token ?? null,
      usage: {
        estimatedCostUsd,
        requestsUsedToday: resRow.requests_used,
        dailyRequestLimit,
        remainingBudgetUsd: Math.max(0, Number((dailyBudgetUsd - resRow.estimated_spend).toFixed(4))),
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unexpected server error';
    return jsonResponse({ error: msg }, 500);
  }
});
