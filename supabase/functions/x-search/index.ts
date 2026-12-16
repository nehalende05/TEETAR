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
    if (!authHeader) return jsonResponse({ error: 'Missing Authorization header' }, 401);

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user },
      error: authErr,
    } = await userClient.auth.getUser();
    if (authErr || !user) return jsonResponse({ error: 'Unauthorised' }, 401);

    if (Deno.env.get('ENABLE_X_INTEGRATION') !== 'true') {
      return jsonResponse({ error: 'External X search is disabled.', code: 'integration_disabled' }, 403);
    }

    const body = await req.json().catch(() => ({}));
    const query = typeof body.query === 'string' ? body.query.trim() : '';
    if (!query) return jsonResponse({ error: 'Search query is required.' }, 400);

    const maxCap = Number(Deno.env.get('X_MAX_POSTS_PER_REQUEST') ?? '10');
    const requestedPosts = Math.min(maxCap, Math.max(1, Number(body.maxResults ?? maxCap)));
    const dailyRequestLimit = Number(Deno.env.get('X_DAILY_REQUEST_LIMIT') ?? '10');
    const dailyBudgetUsd = Number(Deno.env.get('X_DAILY_BUDGET_USD') ?? '0');
    const estimatedCostUsd = Number((requestedPosts * 0.007).toFixed(4));

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: reservation } = await adminClient.rpc('reserve_x_api_budget', {
      p_estimated_cost_usd: estimatedCostUsd,
      p_daily_request_limit: dailyRequestLimit,
      p_daily_budget_usd: dailyBudgetUsd,
    });
    const resRow = Array.isArray(reservation) ? reservation[0] : reservation;
    if (!resRow?.allowed) {
      return jsonResponse({ error: resRow?.reason ?? 'Budget cap reached', code: 'budget_exhausted' }, 429);
    }

    const bearerToken = Deno.env.get('X_BEARER_TOKEN') ?? '';
    if (!bearerToken) return jsonResponse({ error: 'Missing server X bearer token' }, 503);

    const url = new URL('https://api.x.com/2/tweets/search/recent');
    url.searchParams.set('query', `${query} -is:retweet`);
    url.searchParams.set('max_results', String(Math.max(10, requestedPosts)));
    url.searchParams.set('tweet.fields', 'created_at,public_metrics,author_id');
    url.searchParams.set('expansions', 'author_id');
    url.searchParams.set('user.fields', 'name,username');

    const xRes = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${bearerToken}` },
    });

    if (!xRes.ok) {
      return jsonResponse({ error: `X Search returned HTTP ${xRes.status}` }, xRes.status);
    }

    const payload = await xRes.json();
    const users = new Map<string, { name: string; username: string }>();
    for (const u of payload?.includes?.users ?? []) {
      users.set(u.id, u);
    }

    const posts = (payload?.data ?? []).slice(0, requestedPosts).map(
      (t: { id: string; text: string; created_at: string; author_id: string }) => {
        const author = users.get(t.author_id);
        return {
          externalPostId: t.id,
          text: t.text,
          createdAt: t.created_at,
          externalUrl: `https://x.com/i/web/status/${t.id}`,
          author: {
            externalUserId: t.author_id,
            username: author?.username ?? 'unknown',
            displayName: author?.name ?? 'X User',
          },
        };
      }
    );

    return jsonResponse({ source: 'live_x', posts, nextToken: payload?.meta?.next_token ?? null });
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Server error' }, 500);
  }
});
