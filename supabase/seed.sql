-- Teetar Supabase Seed Script (Safe defaults for competition demonstration)

insert into public.integration_settings (key, enable_x_integration, max_posts_per_request)
values ('default', false, 10)
on conflict (key) do nothing;

insert into public.api_budget_limits (budget_date, daily_request_limit, requests_used, daily_budget_usd, estimated_spend_usd)
values (current_date, 10, 0, 0, 0)
on conflict (budget_date) do nothing;

insert into public.ads (advertiser_name, category, body, why_seeing, target_url, is_active)
values (
  'FairCloud EU (Demo Sponsor)',
  'Technology',
  'Host static documentation & civic archives in EU data centres with zero ad-tracker pixels.',
  'Shown at Minimal frequency under your Technology category preferences.',
  'https://faircloud.example.org',
  true
);
