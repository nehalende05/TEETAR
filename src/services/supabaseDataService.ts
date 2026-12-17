import { RealtimeChannel } from '@supabase/supabase-js';
import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient';
import { DirectMessage, Post } from '@/types';

export async function signInSupabaseEmail(
  email: string,
  password: string
): Promise<{ ok: boolean; userId?: string; error?: string }> {
  const supabase = getSupabaseClient();
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase is not configured.' };
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    return { ok: false, error: error?.message ?? 'Unable to sign in with Supabase.' };
  }
  return { ok: true, userId: data.user.id };
}

export async function signUpSupabaseEmail(params: {
  email: string;
  password: string;
  username: string;
  displayName: string;
}): Promise<{ ok: boolean; userId?: string; error?: string }> {
  const supabase = getSupabaseClient();
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase is not configured.' };
  }
  const { data, error } = await supabase.auth.signUp({
    email: params.email,
    password: params.password,
    options: {
      data: {
        username: params.username,
        display_name: params.displayName,
      },
    },
  });
  if (error || !data.user) {
    return { ok: false, error: error?.message ?? 'Unable to register with Supabase.' };
  }
  await supabase.from('profiles').upsert({
    id: data.user.id,
    username: params.username.toLowerCase(),
    display_name: params.displayName,
  });
  return { ok: true, userId: data.user.id };
}

export async function sendSupabasePasswordReset(
  email: string
): Promise<{ ok: boolean; error?: string }> {
  const supabase = getSupabaseClient();
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase is not configured.' };
  }
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function signOutSupabase(): Promise<void> {
  const supabase = getSupabaseClient();
  if (isSupabaseConfigured && supabase) {
    await supabase.auth.signOut().catch(() => {});
  }
}

export async function publishNativePostToSupabase(post: Post): Promise<void> {
  const supabase = getSupabaseClient();
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('posts').insert({
    id: post.id,
    author_id: post.authorId,
    text: post.text,
    reply_to_post_id: post.replyToPostId ?? null,
    root_post_id: post.rootPostId ?? null,
    quoted_post_id: post.quotedPostId ?? null,
    community_id: post.communityId ?? null,
    category_tags: post.categoryTags,
    language: post.language,
    hashtags: post.hashtags,
    mentions: post.mentions,
    source: 'teetar_native',
  });
}

export function subscribeToRealtimeMessages(
  conversationId: string,
  onNewMessage: (msg: DirectMessage) => void
): () => void {
  const supabase = getSupabaseClient();
  if (!isSupabaseConfigured || !supabase) {
    return () => {};
  }
  const channel: RealtimeChannel = supabase
    .channel(`messages:${conversationId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`,
      },
      (payload) => {
        const row = payload.new as {
          id: string;
          conversation_id: string;
          sender_id: string;
          text: string;
          created_at: string;
          is_suspicious?: boolean;
          suspicious_reason?: string;
        };
        onNewMessage({
          id: row.id,
          conversationId: row.conversation_id,
          senderId: row.sender_id,
          text: row.text,
          reactions: [],
          isSuspicious: row.is_suspicious,
          suspiciousReason: row.suspicious_reason,
          createdAt: row.created_at,
        });
      }
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}
