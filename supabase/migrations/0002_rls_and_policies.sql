-- Teetar Row Level Security Policies
-- Enforces strict least-privilege access on all user-owned, private, community, moderation, and API budget tables.

create or replace function public.is_admin_or_moderator()
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1
      from public.profiles
     where id = auth.uid()
       and role in ('admin', 'moderator')
  );
$$;

-- Prevent ordinary users from escalating their own role or verification_type via profile updates
create or replace function public.prevent_role_self_escalation()
returns trigger
language plpgsql
security definer
as $$
begin
  if auth.uid() is not null and not public.is_admin_or_moderator() then
    new.role := old.role;
    new.verification_type := old.verification_type;
    new.verification_note := old.verification_note;
  end if;
  return new;
end;
$$;

create trigger trg_prevent_role_self_escalation
  before update on public.profiles
  for each row
  execute function public.prevent_role_self_escalation();

-- Enable RLS across all tables
alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.user_interests enable row level security;
alter table public.security_events enable row level security;
alter table public.follows enable row level security;
alter table public.blocks enable row level security;
alter table public.mutes enable row level security;
alter table public.communities enable row level security;
alter table public.community_members enable row level security;
alter table public.community_events enable row level security;
alter table public.community_event_responses enable row level security;
alter table public.community_preferences enable row level security;
alter table public.posts enable row level security;
alter table public.post_media enable row level security;
alter table public.likes enable row level security;
alter table public.reposts enable row level security;
alter table public.post_views enable row level security;
alter table public.polls enable row level security;
alter table public.poll_options enable row level security;
alter table public.poll_votes enable row level security;
alter table public.bookmark_folders enable row level security;
alter table public.bookmarks enable row level security;
alter table public.lists enable row level security;
alter table public.list_members enable row level security;
alter table public.feed_preferences enable row level security;
alter table public.custom_feeds enable row level security;
alter table public.content_filters enable row level security;
alter table public.muted_keywords enable row level security;
alter table public.prioritised_accounts enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.message_reactions enable row level security;
alter table public.message_attachments enable row level security;
alter table public.verification_applications enable row level security;
alter table public.verification_decisions enable row level security;
alter table public.reports enable row level security;
alter table public.report_updates enable row level security;
alter table public.moderation_actions enable row level security;
alter table public.appeals enable row level security;
alter table public.appeal_updates enable row level security;
alter table public.admin_audit_logs enable row level security;
alter table public.context_cards enable row level security;
alter table public.context_sources enable row level security;
alter table public.context_ratings enable row level security;
alter table public.context_revisions enable row level security;
alter table public.engagement_events enable row level security;
alter table public.post_analytics enable row level security;
alter table public.profile_analytics enable row level security;
alter table public.notifications enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.digests enable row level security;
alter table public.digest_items enable row level security;
alter table public.digest_preferences enable row level security;
alter table public.ads enable row level security;
alter table public.ad_preferences enable row level security;
alter table public.external_post_refs enable row level security;
alter table public.integration_settings enable row level security;
alter table public.api_budget_limits enable row level security;
alter table public.api_usage_logs enable row level security;

-- Profiles
create policy "Public profiles readable" on public.profiles for select using (true);
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);

-- Personal Preferences & Security Events
create policy "Own preferences" on public.user_preferences for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own interests" on public.user_interests for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own security events" on public.security_events for select using (auth.uid() = user_id);
create policy "Own feed prefs" on public.feed_preferences for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own custom feeds" on public.custom_feeds for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own content filters" on public.content_filters for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own muted keywords" on public.muted_keywords for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own prioritised accounts" on public.prioritised_accounts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Social Graph
create policy "Follows readable" on public.follows for select using (true);
create policy "Manage own follows" on public.follows for all using (auth.uid() = follower_id) with check (auth.uid() = follower_id);
create policy "Manage own blocks" on public.blocks for all using (auth.uid() = blocker_id) with check (auth.uid() = blocker_id);
create policy "Manage own mutes" on public.mutes for all using (auth.uid() = muter_id) with check (auth.uid() = muter_id);

-- Communities (Private communities visible only to members)
create policy "Communities readable by visibility" on public.communities for select using (
  privacy <> 'private'
  or exists (
    select 1 from public.community_members cm
     where cm.community_id = communities.id and cm.user_id = auth.uid()
  )
);
create policy "Authenticated create community" on public.communities for insert with check (auth.uid() = creator_id);
create policy "Community members readable" on public.community_members for select using (
  exists (
    select 1 from public.communities c
     where c.id = community_id
       and (c.privacy <> 'private' or exists (
         select 1 from public.community_members m2 where m2.community_id = c.id and m2.user_id = auth.uid()
       ))
  )
);
create policy "Join or leave public community" on public.community_members for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Community events readable" on public.community_events for select using (true);
create policy "Manage own event rsvp" on public.community_event_responses for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Manage own community prefs" on public.community_preferences for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Posts (Respect blocks and private communities)
create policy "Posts readable when visible" on public.posts for select using (
  not exists (select 1 from public.blocks b where b.blocker_id = auth.uid() and b.blocked_id = posts.author_id)
  and (
    community_id is null
    or exists (
      select 1 from public.communities c
       where c.id = posts.community_id
         and (c.privacy <> 'private' or exists (
           select 1 from public.community_members cm where cm.community_id = c.id and cm.user_id = auth.uid()
         ))
    )
  )
);
create policy "Insert own posts" on public.posts for insert with check (auth.uid() = author_id);
create policy "Delete own posts" on public.posts for delete using (auth.uid() = author_id or public.is_admin_or_moderator());
create policy "Post media readable" on public.post_media for select using (true);
create policy "Insert post media" on public.post_media for insert with check (
  exists (select 1 from public.posts p where p.id = post_id and p.author_id = auth.uid())
);

-- Engagement, Polls, Bookmarks, Lists
create policy "Likes readable" on public.likes for select using (true);
create policy "Manage own likes" on public.likes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Reposts readable" on public.reposts for select using (true);
create policy "Manage own reposts" on public.reposts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Insert post view" on public.post_views for insert with check (viewer_id is null or viewer_id = auth.uid());
create policy "Polls readable" on public.polls for select using (true);
create policy "Poll options readable" on public.poll_options for select using (true);
create policy "Poll votes readable" on public.poll_votes for select using (true);
create policy "Cast own poll vote" on public.poll_votes for insert with check (auth.uid() = user_id);
create policy "Own bookmark folders" on public.bookmark_folders for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own bookmarks" on public.bookmarks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Lists readable if public or owner" on public.lists for select using (not is_private or auth.uid() = owner_id);
create policy "Manage own lists" on public.lists for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "List members readable" on public.list_members for select using (
  exists (select 1 from public.lists l where l.id = list_id and (not l.is_private or l.owner_id = auth.uid()))
);
create policy "Manage own list members" on public.list_members for all using (
  exists (select 1 from public.lists l where l.id = list_id and l.owner_id = auth.uid())
) with check (
  exists (select 1 from public.lists l where l.id = list_id and l.owner_id = auth.uid())
);

-- Private Direct Messaging (Strictly participant-only)
create policy "Conversations participant access" on public.conversations for select using (
  exists (select 1 from public.conversation_members cm where cm.conversation_id = id and cm.user_id = auth.uid())
);
create policy "Create conversation" on public.conversations for insert with check (auth.uid() = created_by);
create policy "Conversation members access" on public.conversation_members for all using (
  user_id = auth.uid() or exists (
    select 1 from public.conversation_members cm where cm.conversation_id = conversation_id and cm.user_id = auth.uid()
  )
);
create policy "Messages participant read" on public.messages for select using (
  exists (select 1 from public.conversation_members cm where cm.conversation_id = conversation_id and cm.user_id = auth.uid())
);
create policy "Messages participant send" on public.messages for insert with check (
  auth.uid() = sender_id
  and exists (select 1 from public.conversation_members cm where cm.conversation_id = conversation_id and cm.user_id = auth.uid())
);
create policy "Messages edit or delete own" on public.messages for update using (auth.uid() = sender_id);
create policy "Message reactions participant" on public.message_reactions for all using (
  exists (
    select 1 from public.messages m
      join public.conversation_members cm on cm.conversation_id = m.conversation_id
     where m.id = message_id and cm.user_id = auth.uid()
  )
);
create policy "Message attachments participant" on public.message_attachments for select using (
  exists (
    select 1 from public.messages m
      join public.conversation_members cm on cm.conversation_id = m.conversation_id
     where m.id = message_id and cm.user_id = auth.uid()
  )
);

-- Verification, Moderation & Appeals
create policy "Own or admin verification apps" on public.verification_applications for select using (auth.uid() = user_id or public.is_admin_or_moderator());
create policy "Submit own verification app" on public.verification_applications for insert with check (auth.uid() = user_id);
create policy "Admin manage verification decisions" on public.verification_decisions for all using (public.is_admin_or_moderator());

create policy "Own or admin reports" on public.reports for select using (auth.uid() = reporter_id or public.is_admin_or_moderator());
create policy "Submit own report" on public.reports for insert with check (auth.uid() = reporter_id);
create policy "Own or admin report updates" on public.report_updates for select using (
  public.is_admin_or_moderator() or exists (select 1 from public.reports r where r.id = report_id and r.reporter_id = auth.uid())
);
create policy "Own or admin moderation actions" on public.moderation_actions for select using (
  public.is_admin_or_moderator() or exists (select 1 from public.reports r where r.id = report_id and r.reporter_id = auth.uid())
);
create policy "Own or admin appeals" on public.appeals for select using (auth.uid() = appellant_id or public.is_admin_or_moderator());
create policy "Submit own appeal" on public.appeals for insert with check (auth.uid() = appellant_id);
create policy "Own or admin appeal updates" on public.appeal_updates for select using (
  public.is_admin_or_moderator() or exists (select 1 from public.appeals a where a.id = appeal_id and a.appellant_id = auth.uid())
);
create policy "Admin only audit logs" on public.admin_audit_logs for all using (public.is_admin_or_moderator());

-- Context Cards
create policy "Context cards public read" on public.context_cards for select using (true);
create policy "Authenticated submit context" on public.context_cards for insert with check (auth.uid() is not null);
create policy "Context sources public read" on public.context_sources for select using (true);
create policy "Manage own context ratings" on public.context_ratings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Context revisions public read" on public.context_revisions for select using (true);

-- Analytics, Notifications, Digest, Ads
create policy "Insert engagement event" on public.engagement_events for insert with check (auth.uid() is not null);
create policy "Post analytics readable by author" on public.post_analytics for select using (
  exists (select 1 from public.posts p where p.id = post_id and p.author_id = auth.uid())
);
create policy "Own profile analytics" on public.profile_analytics for select using (auth.uid() = user_id);

create policy "Own notifications" on public.notifications for all using (auth.uid() = recipient_id) with check (auth.uid() = recipient_id);
create policy "Own notification prefs" on public.notification_preferences for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own digests" on public.digests for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own digest items" on public.digest_items for select using (
  exists (select 1 from public.digests d where d.id = digest_id and d.user_id = auth.uid())
);
create policy "Own digest prefs" on public.digest_preferences for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Active ads readable" on public.ads for select using (is_active = true);
create policy "Own ad prefs" on public.ad_preferences for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- External API Refs & Admin-only Budget Tables
create policy "External post refs readable" on public.external_post_refs for select using (auth.uid() is not null);
create policy "Admin only integration settings" on public.integration_settings for all using (public.is_admin_or_moderator());
create policy "Admin only budget limits" on public.api_budget_limits for all using (public.is_admin_or_moderator());
create policy "Admin only api logs" on public.api_usage_logs for all using (public.is_admin_or_moderator());
