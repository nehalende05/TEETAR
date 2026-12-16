# Teetar — Mobile Social Media Application Rebuild

**Teetar** is a mobile-first React Native & Expo conceptual rebuild of X (formerly Twitter) designed around one core principle:

> **The user controls the platform. The platform does not control the user.**

Core brand pillars: **Control · Trust · Transparency · Community · Expression**

---

## Quick Start (Local Demo Mode)

Teetar runs completely offline-ready in **Demo Mode** out of the box with no external API keys or Supabase setup required.

### 1. Install dependencies

```bash
npm install
```

### 2. Start the Expo development server

```bash
npx expo start
```

- **Android (Expo Go / Emulator):** Press `a` or scan the QR code with the Expo Go app.
- **iOS (Expo Go / Simulator):** Press `i` on macOS or scan the QR code with Camera / Expo Go.
- **Development Build (EAS):** `npx eas-cli@latest build --profile development`

### Demo Accounts

- **Standard Demo User:** `@alex_rivera` (`alex.demo@teetar.local`) — pre-populated with 16 followed accounts, 8 followers, bookmarks, bookmark folders, joined communities, DM threads, muted keyword rules, and report history.
- **Simulated Demo Admin:** `@maya_mod` (`maya.admin@teetar.local`) — accessible from the Login screen or Profile Drawer to inspect the restricted Admin Moderation Console and API Usage & Budget Dashboard.

---

## Environment Configuration

### Mobile App (`.env`)

Copy `.env.example` to `.env`:

```env
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
EXPO_PUBLIC_ENABLE_X_FEED=false
```

> **Security rule:** Never put `X_BEARER_TOKEN`, `X_API_KEY_SECRET`, `X_CLIENT_SECRET`, or Supabase `service_role` keys into `EXPO_PUBLIC_` variables.

### Configuring Supabase

1. Create a Supabase project and set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env`.
2. Apply the SQL migrations in order:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_rls_and_policies.sql`
   - `supabase/migrations/0003_storage_buckets.sql`
3. Optionally seed defaults via `supabase/seed.sql`.
4. Deploy Edge Functions (`x-feed`, `x-search`, `generate-digest`, `moderate-content`, `process-analytics`) using the Supabase CLI:
   ```bash
   supabase functions deploy x-feed x-search generate-digest moderate-content process-analytics
   ```

### Configuring Official X API Integration (Budget-Protected)

1. Copy `supabase/.env.example` to `supabase/.env.local` and fill in your server-side X API v2 credentials:
   ```env
   X_API_KEY=
   X_API_KEY_SECRET=
   X_BEARER_TOKEN=
   X_CLIENT_ID=
   X_CLIENT_SECRET=
   X_REDIRECT_URI=

   ENABLE_X_INTEGRATION=false
   X_MAX_POSTS_PER_REQUEST=10
   X_DAILY_REQUEST_LIMIT=10
   X_DAILY_BUDGET_USD=0
   ```
2. Push secrets to Supabase:
   ```bash
   supabase secrets set --env-file supabase/.env.local
   ```
3. Keep `ENABLE_X_INTEGRATION=false` and `X_DAILY_BUDGET_USD=0` until credentials, developer policy compliance, and an explicit budget cap are confirmed. A `$0` daily budget blocks paid requests on both client preflight and server-side atomic reservation (`reserve_x_api_budget`).

---

## Architecture Overview

- `src/app/` — Expo Router file-based mobile screens (`(auth)`, `(tabs)`, `post`, `profile`, `compose`, `bookmarks`, `lists`, `communities`, `analytics`, `digest`, `safety`, `verification`, `reports`, `appeals`, `context`, `settings`, `admin`).
- `src/theme/` — Centralised design tokens (`colors.ts`, `typography.ts`, `spacing.ts`, `shadows.ts`, `animations.ts`, `brand.ts`, `ThemeProvider.tsx`) supporting Light, Dark, High-Contrast, Reduced Motion, and global Neumorphism toggle.
- `src/components/neumorphic/` — 8 reusable Soft UI controls (`NeumorphicButton`, `NeumorphicIconButton`, `NeumorphicToggle`, `NeumorphicSlider`, `NeumorphicChip`, `NeumorphicFAB`, `NeumorphicTab`, `NeumorphicSearchInput`) across 3 elevation levels.
- `src/features/feed/feedEngine.ts` — Deterministic feed composition engine powering Following (reverse-chronological 0% default), For You (Algorithm Control Slider 0–100%), Discover, Communities, and Custom feeds.
- `src/stores/useTeetarStore.ts` — Zustand store persisted locally with AsyncStorage.
- `src/services/` — `supabaseClient.ts` (SecureStore-backed) and `xFeedService.ts` (budget guard + X API v2 normaliser).
- `src/demo/` — 32 fictional profiles, 108 varied posts, 10 communities, context cards, DM threads, notifications, reports, appeals, verification records, trends, and seeded creator analytics.
- `supabase/` — PostgreSQL migrations, strict Row Level Security policies, Storage buckets, and 5 Deno Edge Functions.

---

## Feature Implementation Status

### Fully Functional (Client & Persistent Local State)
- Three-level Neumorphic Soft UI component library with light/dark tokens, pressed/selected/disabled/loading/focus states, Reanimated scale transitions, Expo Haptics, and Reduced Motion / High-Contrast support.
- 5-tab mobile navigation (`Home`, `Explore`, `Communities`, `Alerts`, `Messages`), sticky Home header, Profile Navigation Drawer, and Floating Compose FAB.
- Algorithm Control Slider (0–100%) with real-time feed composition updates, chronological toggle, custom feed builder, and persistent feed preferences.
- "Why am I seeing this?" recommendation explanations with Show more / Show less / Hide topic controls.
- Smart Content Filters (10 categories + custom topics: Show / Show less / Blur / Hide) and timed muted keywords (24h / 7d / 30d / manual expiration).
- Post composer (text, image/video picker, polls, topic tags, community selector, quote/reply), thread details, likes, reposts, bookmarks, bookmark folders, lists, and profile pages.
- Safety Centre, reversible One-Click Safety Mode (with pre-activation preview), blocked/muted account management, and Privacy/Display/Account settings.
- Conversation Quality Mode (reply sorting, Read-Before-Share reminders, hostility reconsideration prompts, duplicate/spam filtering, public count hiding, configurable reply cooldown).
- Context Cards (supported fact, opinion, disputed, unverified), source links, helpfulness ratings, submissions, and revision history.
- Communities directory, creation, join/leave, guidelines, pinned posts, member directory, and Event RSVPs.
- Creator Analytics screen (7d/30d/90d/Custom metrics, post comparison) and on-demand Daily Digest generator.
- Transparent Demo Ad controls (`off` / `minimal` / `moderate`, allowed categories, hide/report ad, "Why am I seeing this ad?").

### Functional in Demo Mode (Simulated Workflows)
- Authentication (`login`, `register`, `forgot-password`, `onboarding`, local session persistence, Demo Admin switch, Reset Demo Data).
- Identity Verification applications and simulated administrative review (`@maya_mod`).
- Moderation report submissions (`TTR-YYYY-XXXX`), status timelines, appeals, restricted Admin Moderation Console, and audit logs.
- Direct messaging across Primary, Requests, Groups, Spam/Suspicious, and Archived tabs with reactions, replies, edits, and deletions.
- Seeded Trending Topics, seeded Creator Analytics, and Mock X API payload normalisation test (`$0.00` spend).

### Functional After External Service Configuration
- Persistent multi-user Supabase Auth, PostgreSQL storage, Supabase Storage media uploads, Supabase Realtime DM & notification sync, and server-side SQL reply cooldown trigger (`supabase/migrations/*`).
- Authorised live X API v2 retrieval (`supabase/functions/x-feed` and `x-search`) with atomic budget reservation (`reserve_x_api_budget`).

### Partially Implemented
- **Video playback:** `expo-video` integration implemented with autoplay disabled by default; uses a sample demo stream URL in Demo Mode.
- **Notifications:** In-app Notification Centre, quiet hours, batching, and category preferences are implemented; remote OS push notifications are not wired (requires EAS push credentials / physical device).

### Not Implemented
- **End-to-end encryption (E2EE) for Direct Messages:** Architecture accommodates future key exchange, and the UI explicitly states messages are not E2EE.
- **Automated ML content moderation / OCR / image classification:** Prototype relies on explicit tags, keyword rules, and transparent uncertainty labelling.
- **Real payment processing / paid subscriptions:** Intentionally omitted for the prototype; paid verification is prohibited by design.

---

## Future Visual Identity Replacement

1. Replace the text wordmark and tagline in `src/theme/brand.ts`.
2. Update temporary colours, typography, spacing, shadows, and animation curves in `src/theme/`.
3. Add final logo, icon, and font assets under `assets/branding/` and `assets/logos/`.
4. Toggle or restyle Soft UI globally via `display.neumorphismEnabled` in `src/theme/ThemeProvider.tsx` without touching database schemas, feed logic, or API integrations.

---

## Verification & Checks

Run locally:
```bash
npx tsc --noEmit
npx eslint .
npm test
npx expo-doctor
```

Observed results in this environment:
- `npx tsc --noEmit`: Passed (0 errors).
- `npx eslint .`: Passed (0 errors, 0 warnings).
- `npm test`: 4/4 Jest suites passed (15/15 tests passed).
- `npx expo export --platform android`: Bundled 4,297 modules cleanly.
- `npx expo-doctor`: 20/20 checks passed.

## Known Limitations
- Physical Android/iOS hardware testing via Expo Go was not executed in this automated workspace environment.
- Supabase live persistence and live X API HTTP calls require configuring real project credentials and secrets outside version control.
