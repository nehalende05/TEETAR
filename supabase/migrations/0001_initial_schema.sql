-- Teetar Initial Relational Schema
-- Covers users, social graph, native posts, polls, bookmarks, lists, feed preferences,
-- communities, direct messages, verification, moderation, appeals, context cards,
-- analytics, notifications, daily digest, ads, and X API budget protection.

create extension if not exists "pgcrypto";

-- Enums
create type public.content_source as enum ('teetar_native', 'demo', 'live_x');
create type public.user_role as enum ('user', 'moderator', 'admin');
create type public.verification_type as enum ('none', 'individual', 'organization', 'government', 'premium', 'bot', 'parody');
create type public.filter_action as enum ('show', 'less', 'blur', 'hide');
create type public.community_privacy as enum ('public', 'restricted', 'private');
create type public.inbox_category as enum ('primary', 'requests', 'groups', 'spam', 'archived');
create type public.report_status as enum ('submitted', 'under_review', 'additional_information_required', 'resolved', 'no_violation_found', 'action_taken');
create type public.appeal_status as enum ('submitted', 'under_review', 'approved', 'rejected');
create type public.verification_app_status as enum ('submitted', 'under_review', 'approved', 'rejected');
create type public.context_classification as enum ('supported_fact', 'opinion', 'disputed', 'unverified');

-- 1. Users and Profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-zA-Z0-9_]{3,24}$'),
  display_name text not null,
  bio text not null default '',
  location text,
  website text,
  avatar_url text,
  cover_url text,
  verification_type public.verification_type not null default 'none',
  verification_note text,
  organization_affiliation text,
  role public.user_role not null default 'user',
  source public.content_source not null default 'teetar_native',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  appearance text not null default 'system' check (appearance in ('light', 'dark', 'system')),
  high_contrast boolean not null default false,
  reduced_motion boolean not null default false,
  neumorphism_enabled boolean not null default true,
  haptics_enabled boolean not null default true,
  video_autoplay boolean not null default false,
  reply_permission text not null default 'everyone',
  mention_permission text not null default 'everyone',
  dm_permission text not null default 'requests',
  media_tag_permission text not null default 'following',
  group_add_permission text not null default 'following',
  discoverable_by_contact boolean not null default false,
  safety_mode_enabled boolean not null default false,
  conversation_quality_enabled boolean not null default true,
  reply_cooldown_seconds integer not null default 15 check (reply_cooldown_seconds >= 0 and reply_cooldown_seconds <= 300),
  hide_public_counts boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.user_interests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  interest text not null,
  created_at timestamptz not null default now(),
  unique (user_id, interest)
);

create table public.security_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  event_type text not null,
  device_label text,
  created_at timestamptz not null default now()
);

-- 2. Social Connections
create table public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

create table public.blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table public.mutes (
  muter_id uuid not null references public.profiles(id) on delete cascade,
  muted_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (muter_id, muted_id),
  check (muter_id <> muted_id)
);

-- 3. Communities (created before posts so posts.community_id can reference it)
create table public.communities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null,
  category text not null,
  cover_url text,
  privacy public.community_privacy not null default 'public',
  guidelines text[] not null default '{}',
  creator_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.community_members (
  community_id uuid not null references public.communities(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('member', 'moderator', 'owner')),
  joined_at timestamptz not null default now(),
  primary key (community_id, user_id)
);

create table public.community_events (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities(id) on delete cascade,
  title text not null,
  description text not null,
  starts_at timestamptz not null,
  location_label text not null,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.community_event_responses (
  event_id uuid not null references public.community_events(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  response text not null check (response in ('going', 'interested')),
  updated_at timestamptz not null default now(),
  primary key (event_id, user_id)
);

create table public.community_preferences (
  community_id uuid not null references public.communities(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  notification_level text not null default 'highlights' check (notification_level in ('all', 'highlights', 'muted')),
  primary key (community_id, user_id)
);

-- 4. Posts & Engagement
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  text text not null check (char_length(text) between 1 and 500),
  reply_to_post_id uuid references public.posts(id) on delete set null,
  root_post_id uuid references public.posts(id) on delete set null,
  quoted_post_id uuid references public.posts(id) on delete set null,
  reposted_post_id uuid references public.posts(id) on delete set null,
  community_id uuid references public.communities(id) on delete set null,
  category_tags text[] not null default '{}',
  language text not null default 'en',
  hashtags text[] not null default '{}',
  mentions text[] not null default '{}',
  is_pinned_in_community boolean not null default false,
  source public.content_source not null default 'teetar_native',
  created_at timestamptz not null default now()
);
create index idx_posts_author_created on public.posts(author_id, created_at desc);
create index idx_posts_community_created on public.posts(community_id, created_at desc);
create index idx_posts_reply_parent on public.posts(reply_to_post_id);

create table public.post_media (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  media_type text not null check (media_type in ('image', 'video')),
  storage_path text not null,
  alt_text text,
  aspect_ratio numeric(6,3),
  created_at timestamptz not null default now()
);

create table public.likes (
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

create table public.reposts (
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

create table public.post_views (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  viewer_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.polls (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null unique references public.posts(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table public.poll_options (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.polls(id) on delete cascade,
  label text not null,
  sort_order integer not null default 0
);

create table public.poll_votes (
  poll_id uuid not null references public.polls(id) on delete cascade,
  option_id uuid not null references public.poll_options(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (poll_id, user_id)
);

-- 5. Bookmarks & Lists
create table public.bookmark_folders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  description text,
  created_at timestamptz not null default now()
);

create table public.bookmarks (
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  folder_id uuid references public.bookmark_folders(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

create table public.lists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  description text not null default '',
  is_private boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.list_members (
  list_id uuid not null references public.lists(id) on delete cascade,
  member_id uuid not null references public.profiles(id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (list_id, member_id)
);

-- 6. Feed Preferences & Filters
create table public.feed_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  active_feed text not null default 'following',
  algorithm_ratio integer not null default 0 check (algorithm_ratio between 0 and 100),
  chronological_sort boolean not null default true,
  hide_reposts boolean not null default false,
  hide_quote_posts boolean not null default false,
  hide_suggested_accounts boolean not null default false,
  hide_recommended_posts boolean not null default false,
  hide_viewed_posts boolean not null default false,
  languages text[] not null default '{}',
  reduce_repetitive_content boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.custom_feeds (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  account_ids uuid[] not null default '{}',
  topics text[] not null default '{}',
  languages text[] not null default '{}',
  chronological boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.content_filters (
  user_id uuid not null references public.profiles(id) on delete cascade,
  category text not null,
  action public.filter_action not null default 'show',
  updated_at timestamptz not null default now(),
  primary key (user_id, category)
);

create table public.muted_keywords (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  term text not null,
  match_type text not null check (match_type in ('word', 'phrase', 'hashtag', 'topic')),
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.prioritised_accounts (
  user_id uuid not null references public.profiles(id) on delete cascade,
  target_user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, target_user_id)
);

-- 7. Messaging
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  title text,
  is_group boolean not null default false,
  created_by uuid not null references public.profiles(id) on delete cascade,
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  category public.inbox_category not null default 'primary',
  is_muted boolean not null default false,
  read_receipts_enabled boolean not null default true,
  typing_indicators_enabled boolean not null default true,
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  text text not null,
  reply_to_message_id uuid references public.messages(id) on delete set null,
  is_suspicious boolean not null default false,
  suspicious_reason text,
  edited_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);
create index idx_messages_conv_created on public.messages(conversation_id, created_at asc);

create table public.message_reactions (
  message_id uuid not null references public.messages(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  emoji text not null,
  created_at timestamptz not null default now(),
  primary key (message_id, user_id, emoji)
);

create table public.message_attachments (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.messages(id) on delete cascade,
  storage_path text not null,
  media_type text not null check (media_type in ('image', 'video')),
  created_at timestamptz not null default now()
);

-- 8. Verification
create table public.verification_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  requested_type public.verification_type not null,
  full_name_or_org text not null,
  category text not null,
  reference_url text,
  statement text not null,
  status public.verification_app_status not null default 'submitted',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.verification_decisions (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.verification_applications(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id) on delete restrict,
  decision public.verification_app_status not null,
  explanation text not null,
  created_at timestamptz not null default now()
);

-- 9. Moderation & Appeals
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reference_number text not null unique,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null,
  target_id text not null,
  target_summary text not null,
  reason text not null,
  details text not null,
  status public.report_status not null default 'submitted',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.report_updates (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  status public.report_status not null,
  note text not null,
  is_automated boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  reason text not null,
  guideline text not null,
  restriction_duration text not null,
  is_automated boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.appeals (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  appellant_id uuid not null references public.profiles(id) on delete cascade,
  explanation text not null,
  supporting_info text,
  status public.appeal_status not null default 'submitted',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.appeal_updates (
  id uuid primary key default gen_random_uuid(),
  appeal_id uuid not null references public.appeals(id) on delete cascade,
  status public.appeal_status not null,
  outcome_note text not null,
  created_at timestamptz not null default now()
);

create table public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.profiles(id) on delete restrict,
  action text not null,
  target_summary text not null,
  created_at timestamptz not null default now()
);

-- 10. Context Cards
create table public.context_cards (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  classification public.context_classification not null,
  summary text not null,
  correction text,
  background_info text,
  diverse_agreement_score numeric(4,3) not null default 0.5,
  is_reviewed_by_moderation boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.context_sources (
  id uuid primary key default gen_random_uuid(),
  context_card_id uuid not null references public.context_cards(id) on delete cascade,
  label text not null,
  url text not null,
  published_at date
);

create table public.context_ratings (
  context_card_id uuid not null references public.context_cards(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating text not null check (rating in ('helpful', 'not_helpful')),
  created_at timestamptz not null default now(),
  primary key (context_card_id, user_id)
);

create table public.context_revisions (
  id uuid primary key default gen_random_uuid(),
  context_card_id uuid not null references public.context_cards(id) on delete cascade,
  updated_by uuid not null references public.profiles(id) on delete cascade,
  summary text not null,
  note text not null,
  created_at timestamptz not null default now()
);

-- 11. Analytics (Aggregated — never exposes individual viewer IDs publicly)
create table public.engagement_events (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  event_type text not null check (event_type in ('impression', 'like', 'reply', 'repost', 'bookmark', 'profile_visit')),
  created_at timestamptz not null default now()
);

create table public.post_analytics (
  post_id uuid primary key references public.posts(id) on delete cascade,
  impressions integer not null default 0,
  unique_reach integer not null default 0,
  engagements integer not null default 0,
  updated_at timestamptz not null default now()
);

create table public.profile_analytics (
  user_id uuid not null references public.profiles(id) on delete cascade,
  metric_date date not null,
  impressions integer not null default 0,
  profile_visits integer not null default 0,
  follower_delta integer not null default 0,
  primary key (user_id, metric_date)
);

-- 12. Notifications & Daily Digest
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  category text not null,
  title text not null,
  body text not null,
  actor_id uuid references public.profiles(id) on delete set null,
  post_id uuid references public.posts(id) on delete set null,
  report_id uuid references public.reports(id) on delete set null,
  is_read boolean not null default false,
  source public.content_source not null default 'teetar_native',
  created_at timestamptz not null default now()
);

create table public.notification_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  mentions boolean not null default true,
  replies boolean not null default true,
  messages boolean not null default true,
  communities boolean not null default true,
  security_alerts boolean not null default true,
  moderation_updates boolean not null default true,
  promotional_notifications boolean not null default false,
  batching_enabled boolean not null default true,
  quiet_hours_enabled boolean not null default false,
  quiet_hours_start text not null default '22:00',
  quiet_hours_end text not null default '07:00',
  updated_at timestamptz not null default now()
);

create table public.digests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  period text not null check (period in ('morning', 'evening', 'on_demand')),
  generated_at timestamptz not null default now()
);

create table public.digest_items (
  id uuid primary key default gen_random_uuid(),
  digest_id uuid not null references public.digests(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  section text not null,
  summary text not null
);

create table public.digest_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  schedule text not null default 'morning',
  included_topics text[] not null default '{}',
  item_count integer not null default 5,
  preferred_time text not null default '08:00'
);

-- 13. Advertising
create table public.ads (
  id uuid primary key default gen_random_uuid(),
  advertiser_name text not null,
  category text not null,
  body text not null,
  why_seeing text not null,
  target_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.ad_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  frequency text not null default 'minimal' check (frequency in ('off', 'minimal', 'moderate')),
  allowed_categories text[] not null default '{}'
);

-- 14. External X API References & Cost Protection (Policy-compliant reference-only storage)
create table public.external_post_refs (
  external_post_id text primary key,
  external_author_id text not null,
  external_url text not null,
  fetched_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours')
);

create table public.integration_settings (
  key text primary key,
  enable_x_integration boolean not null default false,
  max_posts_per_request integer not null default 10,
  updated_at timestamptz not null default now()
);

create table public.api_budget_limits (
  budget_date date primary key default current_date,
  daily_request_limit integer not null default 10,
  requests_used integer not null default 0,
  daily_budget_usd numeric(10,4) not null default 0,
  estimated_spend_usd numeric(10,4) not null default 0
);

create table public.api_usage_logs (
  id uuid primary key default gen_random_uuid(),
  requested_by uuid references public.profiles(id) on delete set null,
  endpoint text not null,
  requested_posts integer not null default 0,
  returned_posts integer not null default 0,
  estimated_cost_usd numeric(10,4) not null default 0,
  status text not null,
  message text not null,
  created_at timestamptz not null default now()
);

-- Server-side Reply Cooldown Enforcement Trigger
create or replace function public.enforce_reply_cooldown()
returns trigger
language plpgsql
security definer
as $$
declare
  v_cooldown integer;
  v_last_reply timestamptz;
begin
  if new.reply_to_post_id is null then
    return new;
  end if;

  select coalesce(reply_cooldown_seconds, 15)
    into v_cooldown
    from public.user_preferences
   where user_id = new.author_id;

  if v_cooldown is null or v_cooldown <= 0 then
    return new;
  end if;

  select max(created_at)
    into v_last_reply
    from public.posts
   where author_id = new.author_id
     and reply_to_post_id is not null;

  if v_last_reply is not null and (extract(epoch from (now() - v_last_reply)) < v_cooldown) then
    raise exception 'Reply cooldown active. Wait % seconds before replying again.', v_cooldown;
  end if;

  return new;
end;
$$;

create trigger trg_enforce_reply_cooldown
  before insert on public.posts
  for each row
  execute function public.enforce_reply_cooldown();

-- Atomic Budget Reservation for concurrent X API requests
create or replace function public.reserve_x_api_budget(
  p_estimated_cost_usd numeric,
  p_daily_request_limit integer,
  p_daily_budget_usd numeric
)
returns table(allowed boolean, reason text, requests_used integer, estimated_spend numeric)
language plpgsql
security definer
as $$
declare
  v_row public.api_budget_limits%rowtype;
begin
  insert into public.api_budget_limits (budget_date, daily_request_limit, daily_budget_usd)
  values (current_date, p_daily_request_limit, p_daily_budget_usd)
  on conflict (budget_date) do nothing;

  select * into v_row
    from public.api_budget_limits
   where budget_date = current_date
   for update;

  if v_row.daily_budget_usd <= 0 then
    return query select false, 'Daily X API budget is $0.00; paid requests blocked.', v_row.requests_used, v_row.estimated_spend_usd;
    return;
  end if;

  if v_row.requests_used >= v_row.daily_request_limit then
    return query select false, 'Daily request quota exhausted.', v_row.requests_used, v_row.estimated_spend_usd;
    return;
  end if;

  if (v_row.estimated_spend_usd + p_estimated_cost_usd) > v_row.daily_budget_usd then
    return query select false, 'Estimated request cost exceeds remaining daily budget.', v_row.requests_used, v_row.estimated_spend_usd;
    return;
  end if;

  update public.api_budget_limits
     set requests_used = requests_used + 1,
         estimated_spend_usd = estimated_spend_usd + p_estimated_cost_usd
   where budget_date = current_date
   returning * into v_row;

  return query select true, 'Reserved', v_row.requests_used, v_row.estimated_spend_usd;
end;
$$;
