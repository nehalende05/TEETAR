import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const authHeader = req.headers.get('Authorization') ?? '';

  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const {
    data: { user },
  } = await userClient.auth.getUser();
  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorised' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // Server-side admin / moderator permission check
  const adminClient = createClient(supabaseUrl, serviceRoleKey);
  const { data: profile } = await adminClient
    .from('profiles')
    .select('role, username')
    .eq('id', user.id)
    .single();

  if (!profile || (profile.role !== 'admin' && profile.role !== 'moderator')) {
    return new Response(JSON.stringify({ error: 'Forbidden: admin or moderator role required.' }), {
      status: 403,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const body = await req.json().catch(() => ({}));
  const { reportId, status, note, restrictionDuration } = body;

  await adminClient
    .from('reports')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', reportId);

  await adminClient.from('report_updates').insert({
    report_id: reportId,
    status,
    note,
    is_automated: false,
  });

  if (status === 'action_taken') {
    await adminClient.from('moderation_actions').insert({
      report_id: reportId,
      actor_id: user.id,
      reason: note,
      guideline: 'Teetar Community Guidelines',
      restriction_duration: restrictionDuration ?? 'Warning',
      is_automated: false,
    });
  }

  await adminClient.from('admin_audit_logs').insert({
    admin_id: user.id,
    action: `Report ${reportId} -> ${status}`,
    target_summary: note,
  });

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
});
