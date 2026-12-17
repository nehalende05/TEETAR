import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  DEMO_ADMIN_USER_ID,
  DEMO_CURRENT_USER_ID,
  SEED_PROFILES,
} from '@/demo/seedProfiles';
import {
  INITIAL_FOLLOWED_IDS,
  INITIAL_FOLLOWER_IDS,
  SEED_ANALYTICS,
  SEED_APPEALS,
  SEED_COMMUNITIES,
  SEED_CONTEXT_CARDS,
  SEED_CONVERSATIONS,
  SEED_MESSAGES,
  SEED_NOTIFICATIONS,
  SEED_POSTS,
  SEED_REPORTS,
  SEED_TRENDING_TOPICS,
  SEED_VERIFICATION_APPS,
} from '@/demo/seedData';
import { DisplaySettingsState } from '@/theme/ThemeProvider';
import {
  AdPreferences,
  AdminAuditLog,
  ApiBudgetStatus,
  ApiUsageLog,
  AppealStatus,
  BookmarkFolder,
  Community,
  CommunityPrivacy,
  ContentFilterAction,
  ContentFilterCategory,
  ContextCard,
  ContextClassification,
  Conversation,
  ConversationQualitySettings,
  CreatorAnalyticsData,
  CustomFeedConfig,
  DailyDigest,
  DigestPreferences,
  DirectMessage,
  FeedPreferences,
  InterestCategory,
  ModerationAppeal,
  ModerationReport,
  MuteDuration,
  MutedKeyword,
  NotificationItem,
  NotificationPreferences,
  Post,
  PostMedia,
  Profile,
  ReportReason,
  ReportStatus,
  SafetySettings,
  TrendingTopic,
  UserList,
  VerificationAppStatus,
  VerificationApplication,
} from '@/types';
import {
  detectExternalUrl,
  detectHostileTone,
  detectSuspiciousMessage,
  extractHashtags,
  extractMentions,
  generateReportRef,
} from '@/utils/formatters';
import { isSupabaseConfigured } from '@/services/supabaseClient';
import { publishNativePostToSupabase, signOutSupabase } from '@/services/supabaseDataService';

export interface AuthSessionState {
  isAuthenticated: boolean;
  isDemoMode: boolean;
  hasCompletedOnboarding: boolean;
  currentUserId: string;
  email: string;
  lastLoginAt: string | null;
}

export interface TeetarState {
  // Hydration & Drawer
  _hasHydrated: boolean;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;

  // Auth
  auth: AuthSessionState;
  signInDemo: (asAdmin?: boolean) => void;
  signInWithEmail: (email: string, password: string) => { ok: boolean; error?: string };
  registerLocalUser: (params: {
    email: string;
    displayName: string;
    username: string;
  }) => { ok: boolean; error?: string };
  completeOnboarding: (params: {
    displayName: string;
    username: string;
    avatarUrl?: string;
    interests: InterestCategory[];
    languages: string[];
    politicsFilter: ContentFilterAction;
    appearance: DisplaySettingsState['appearance'];
  }) => void;
  signOut: () => void;
  deleteAccount: () => void;

  // Display & Accessibility
  display: DisplaySettingsState;
  updateDisplay: (patch: Partial<DisplaySettingsState>) => void;

  // Profiles & Social Graph
  profilesById: Record<string, Profile>;
  followedIds: string[];
  followerIds: string[];
  blockedIds: string[];
  mutedIds: string[];
  updateCurrentProfile: (patch: Partial<Profile>) => void;
  toggleFollow: (targetUserId: string) => void;
  toggleBlock: (targetUserId: string) => void;
  toggleMuteAccount: (targetUserId: string) => void;
  togglePrioritizeAccount: (targetUserId: string) => void;

  // Posts & Interactions
  posts: Post[];
  likedPostIds: string[];
  repostedPostIds: string[];
  bookmarkedPostIds: string[];
  bookmarkFolders: BookmarkFolder[];
  bookmarkFolderMap: Record<string, string>; // postId -> folderId
  viewedPostIds: string[];
  lastReplyTimestampByUser: Record<string, number>;
  createPost: (params: {
    text: string;
    media?: PostMedia[];
    pollOptions?: string[];
    categoryTags?: string[];
    language?: string;
    communityId?: string;
    replyToPostId?: string;
    quotedPostId?: string;
  }) => { ok: boolean; post?: Post; error?: string; cooldownRemainingSec?: number };
  toggleLike: (postId: string) => void;
  toggleRepost: (postId: string) => void;
  toggleBookmark: (postId: string, folderId?: string) => void;
  createBookmarkFolder: (name: string, description?: string) => BookmarkFolder;
  assignBookmarkToFolder: (postId: string, folderId: string) => void;
  votePoll: (postId: string, optionId: string) => void;
  markPostViewed: (postId: string) => void;

  // Feed Preferences & Recommendations
  feedPreferences: FeedPreferences;
  updateFeedPreferences: (patch: Partial<FeedPreferences>) => void;
  saveCustomFeed: (config: CustomFeedConfig) => void;
  resetFeedPreferences: () => void;
  topicFeedbackScores: Record<string, number>;
  hiddenTopicIds: string[];
  recordTopicFeedback: (topic: string, delta: number) => void;
  hideTopic: (topic: string) => void;
  unhideTopic: (topic: string) => void;

  // Content Filters & Muted Keywords
  contentFilters: Record<ContentFilterCategory, ContentFilterAction>;
  setContentFilter: (category: ContentFilterCategory, action: ContentFilterAction) => void;
  mutedKeywords: MutedKeyword[];
  addMutedKeyword: (
    term: string,
    matchType: MutedKeyword['matchType'],
    duration: MuteDuration
  ) => void;
  removeMutedKeyword: (id: string) => void;

  // Lists
  lists: UserList[];
  createList: (name: string, description: string, isPrivate: boolean) => void;
  toggleListMember: (listId: string, userId: string) => void;

  // Communities
  communities: Community[];
  joinedCommunityIds: string[];
  toggleJoinCommunity: (communityId: string) => void;
  createCommunity: (params: {
    name: string;
    description: string;
    category: InterestCategory;
    privacy: CommunityPrivacy;
    guidelines: string[];
  }) => Community;
  rsvpCommunityEvent: (
    communityId: string,
    eventId: string,
    response: 'going' | 'interested' | null
  ) => void;
  setCommunityNotificationPref: (
    communityId: string,
    pref: Community['notificationPreference']
  ) => void;

  // Messaging
  conversations: Conversation[];
  messages: DirectMessage[];
  sendMessage: (params: {
    conversationId: string;
    text: string;
    attachmentUrl?: string;
    replyToMessageId?: string;
  }) => DirectMessage;
  editMessage: (messageId: string, nextText: string) => void;
  deleteMessage: (messageId: string) => void;
  toggleMessageReaction: (messageId: string, emoji: string) => void;
  startConversationWith: (targetUserId: string) => Conversation;
  updateConversationSettings: (
    conversationId: string,
    patch: Partial<Pick<Conversation, 'isMuted' | 'category' | 'readReceiptsEnabled' | 'typingIndicatorsEnabled'>>
  ) => void;

  // Notifications
  notifications: NotificationItem[];
  notificationPreferences: NotificationPreferences;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateNotificationPreferences: (patch: Partial<NotificationPreferences>) => void;

  // Safety, Conversation Quality, Moderation & Verification
  safetySettings: SafetySettings;
  updateSafetySettings: (patch: Partial<SafetySettings>) => void;
  enableSafetyMode: () => void;
  disableSafetyMode: () => void;

  conversationQuality: ConversationQualitySettings;
  updateConversationQuality: (patch: Partial<ConversationQualitySettings>) => void;

  contextCards: ContextCard[];
  rateContextCard: (cardId: string, rating: 'helpful' | 'not_helpful') => void;
  submitContextCard: (params: {
    postId: string;
    classification: ContextClassification;
    summary: string;
    sourceLabel?: string;
    sourceUrl?: string;
  }) => ContextCard;

  reports: ModerationReport[];
  submitReport: (params: {
    targetType: ModerationReport['targetType'];
    targetId: string;
    targetSummary: string;
    reason: ReportReason;
    details: string;
  }) => ModerationReport;

  appeals: ModerationAppeal[];
  submitAppeal: (params: {
    reportId: string;
    explanation: string;
    supportingInfo?: string;
  }) => ModerationAppeal | null;

  verificationApplications: VerificationApplication[];
  submitVerificationApp: (params: {
    requestedType: VerificationApplication['requestedType'];
    fullNameOrOrg: string;
    category: string;
    referenceUrl?: string;
    statement: string;
  }) => VerificationApplication;

  // Admin Moderation & Audit (server-role guarded when Supabase active; demo admin check in Demo Mode)
  adminAuditLogs: AdminAuditLog[];
  adminReviewReport: (
    reportId: string,
    nextStatus: ReportStatus,
    note: string,
    restrictionDuration?: string
  ) => { ok: boolean; error?: string };
  adminReviewAppeal: (
    appealId: string,
    nextStatus: AppealStatus,
    outcomeNote: string
  ) => { ok: boolean; error?: string };
  adminReviewVerification: (
    appId: string,
    nextStatus: VerificationAppStatus,
    explanation: string
  ) => { ok: boolean; error?: string };

  // Explore, Search, Digest, Ads, Analytics, API Budget
  trendingTopics: TrendingTopic[];
  hiddenTrendIds: string[];
  recentSearches: string[];
  savedSearches: string[];
  hideTrend: (trendId: string) => void;
  addSearchQuery: (q: string) => void;
  toggleSavedSearch: (q: string) => void;
  clearSearchHistory: () => void;

  digests: DailyDigest[];
  digestPreferences: DigestPreferences;
  updateDigestPreferences: (patch: Partial<DigestPreferences>) => void;
  generateDigestNow: (period?: DailyDigest['period']) => DailyDigest;

  adPreferences: AdPreferences;
  updateAdPreferences: (patch: Partial<AdPreferences>) => void;
  hideAd: (postId: string) => void;
  reportAd: (postId: string, reason: string) => ModerationReport;

  analyticsByRange: Record<'7d' | '30d' | '90d' | 'custom', CreatorAnalyticsData>;

  apiBudget: ApiBudgetStatus;
  updateApiBudget: (patch: Partial<ApiBudgetStatus>) => void;
  appendApiUsageLog: (log: ApiUsageLog) => void;

  // Demo Reset
  resetDemoData: () => void;
}

const toProfileRecord = (list: Profile[]): Record<string, Profile> =>
  Object.fromEntries(list.map((p) => [p.id, p]));

const DEFAULT_DISPLAY: DisplaySettingsState = {
  appearance: 'system',
  highContrast: false,
  reducedMotionOverride: false,
  neumorphismEnabled: true,
  hapticsEnabled: true,
  videoAutoplay: false,
};

const DEFAULT_FEED_PREFS: FeedPreferences = {
  activeFeed: 'following', // Section 11: Following is default for new users
  algorithmRatio: 0, // Section 12: 0% exclusively followed accounts by default
  chronologicalSort: true,
  hideReposts: false,
  hideQuotePosts: false,
  hideSuggestedAccounts: false,
  hideRecommendedPosts: false,
  hideViewedPosts: false,
  languages: [],
  prioritizedAccountIds: ['user_elena', 'user_priya_sci'],
  prioritizedInterests: ['Design', 'Technology'],
  mediaFilters: {
    text: true,
    images: true,
    videos: true,
    polls: true,
  },
  reduceRepetitiveContent: true,
  activeCustomFeedId: 'custom_calm_tech',
  customFeeds: [
    {
      id: 'custom_calm_tech',
      name: 'Calm Design & Local Tech',
      accountIds: [],
      topics: ['Design', 'Technology', 'Science'],
      languages: ['en'],
      mediaTypes: { text: true, images: true, videos: true, polls: true },
      chronological: true,
    },
  ],
};

const DEFAULT_CONTENT_FILTERS: Record<ContentFilterCategory, ContentFilterAction> = {
  politics: 'less',
  sports: 'show',
  celebrity: 'show',
  entertainment: 'show',
  crypto: 'blur',
  explicit: 'hide',
  violence: 'hide',
  spoilers: 'blur',
  promotional: 'less',
  memes: 'show',
};

const DEFAULT_SAFETY: SafetySettings = {
  replyPermission: 'everyone',
  mentionPermission: 'everyone',
  dmPermission: 'requests',
  mediaTagPermission: 'following',
  groupAddPermission: 'following',
  discoverableByContact: false,
  safetyModeEnabled: false,
};

const DEFAULT_CONV_QUALITY: ConversationQualitySettings = {
  enabled: true,
  defaultReplySort: 'quality',
  slowModeCooldownSeconds: 15,
  hidePublicEngagementCounts: false,
  readBeforeShareReminders: true,
  reconsiderationPrompts: true,
  filterDuplicatesAndSpam: true,
};

const DEFAULT_NOTIF_PREFS: NotificationPreferences = {
  mentions: true,
  replies: true,
  messages: true,
  communities: true,
  securityAlerts: true,
  moderationUpdates: true,
  promotionalNotifications: false, // Disabled by default
  batchingEnabled: true,
  quietHoursEnabled: false,
  quietHoursStart: '22:00',
  quietHoursEnd: '07:00',
  priorityAccountsOnly: false,
  dailySummaryEnabled: false,
};

const DEFAULT_AD_PREFS: AdPreferences = {
  frequency: 'minimal',
  allowedCategories: ['Technology', 'Design', 'Education'],
  hiddenAdIds: [],
  reportedAdIds: [],
};

const DEFAULT_DIGEST_PREFS: DigestPreferences = {
  schedule: 'morning',
  includedTopics: ['Design', 'Technology', 'Science', 'Local communities'],
  itemCount: 5,
  preferredTime: '08:00',
  prioritizedAccountIds: ['user_elena', 'user_priya_sci'],
};

const DEFAULT_API_BUDGET: ApiBudgetStatus = {
  integrationEnabled: false,
  demoModeEnabled: true,
  maxPostsPerRequest: 10,
  dailyRequestLimit: 10,
  requestsUsedToday: 0,
  dailyBudgetUsd: 0,
  estimatedSpendTodayUsd: 0,
  logs: [
    {
      id: 'log_init_1',
      endpoint: 'x-feed',
      requestedPosts: 0,
      returnedPosts: 0,
      estimatedCostUsd: 0,
      status: 'blocked_disabled',
      message: 'Live X integration disabled by default; Demo Mode active with $0.00 spend.',
      createdAt: new Date().toISOString(),
    },
  ],
};

function buildInitialSeedState() {
  return {
    profilesById: toProfileRecord(SEED_PROFILES),
    followedIds: [...INITIAL_FOLLOWED_IDS],
    followerIds: [...INITIAL_FOLLOWER_IDS],
    blockedIds: ['user_spam_crypto'],
    mutedIds: [] as string[],
    posts: [...SEED_POSTS],
    likedPostIds: ['post_1', 'post_4'],
    repostedPostIds: ['post_12'],
    bookmarkedPostIds: ['post_1', 'post_4', 'post_11'],
    bookmarkFolders: [
      {
        id: 'folder_design',
        name: 'Design References',
        description: 'Tactile UI, contrast & accessibility notes',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'folder_research',
        name: 'Open Data & Science',
        description: 'Peer-reviewed datasets & context cards',
        createdAt: new Date().toISOString(),
      },
    ] as BookmarkFolder[],
    bookmarkFolderMap: {
      post_1: 'folder_design',
      post_4: 'folder_research',
      post_11: 'folder_research',
    } as Record<string, string>,
    viewedPostIds: [] as string[],
    lastReplyTimestampByUser: {} as Record<string, number>,
    feedPreferences: { ...DEFAULT_FEED_PREFS },
    topicFeedbackScores: {} as Record<string, number>,
    hiddenTopicIds: [] as string[],
    contentFilters: { ...DEFAULT_CONTENT_FILTERS },
    mutedKeywords: [
      {
        id: 'kw_1',
        term: 'airdrop',
        matchType: 'word' as const,
        duration: '30d' as const,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 30 * 86_400_000).toISOString(),
      },
    ] as MutedKeyword[],
    lists: [
      {
        id: 'list_ui_engineers',
        name: 'Calm UI & Mobile Craft',
        description: 'Designers and mobile engineers building humane software.',
        isPrivate: false,
        memberIds: ['user_elena', 'user_kenji', 'user_meera_ux', 'user_yuna_type'],
        createdAt: new Date().toISOString(),
      },
    ] as UserList[],
    communities: [...SEED_COMMUNITIES],
    joinedCommunityIds: ['comm_design_systems', 'comm_local_canopy', 'comm_rn_craft'],
    conversations: [...SEED_CONVERSATIONS],
    messages: [...SEED_MESSAGES],
    notifications: [...SEED_NOTIFICATIONS],
    notificationPreferences: { ...DEFAULT_NOTIF_PREFS },
    safetySettings: { ...DEFAULT_SAFETY },
    conversationQuality: { ...DEFAULT_CONV_QUALITY },
    contextCards: [...SEED_CONTEXT_CARDS],
    reports: [...SEED_REPORTS],
    appeals: [...SEED_APPEALS],
    verificationApplications: [...SEED_VERIFICATION_APPS],
    adminAuditLogs: [
      {
        id: 'audit_1',
        adminUsername: 'maya_mod',
        action: 'Action Taken on Report TTR-2026-4102',
        targetSummary: 'Suppressed deceptive crypto giveaway post in discovery feeds',
        createdAt: new Date(Date.now() - 5 * 3_600_000).toISOString(),
      },
    ] as AdminAuditLog[],
    trendingTopics: [...SEED_TRENDING_TOPICS],
    hiddenTrendIds: [] as string[],
    recentSearches: ['#DesignSystems', 'Local-First Sync', 'Algorithm Slider'],
    savedSearches: ['#DesignSystems'],
    digests: [] as DailyDigest[],
    digestPreferences: { ...DEFAULT_DIGEST_PREFS },
    adPreferences: { ...DEFAULT_AD_PREFS },
    analyticsByRange: SEED_ANALYTICS,
    apiBudget: { ...DEFAULT_API_BUDGET },
  };
}

export const useTeetarStore = create<TeetarState>()(
  persist(
    (set, get) => ({
      _hasHydrated: false,
      drawerOpen: false,
      setDrawerOpen: (open) => set({ drawerOpen: open }),

      auth: {
        isAuthenticated: false,
        isDemoMode: true,
        hasCompletedOnboarding: true,
        currentUserId: DEMO_CURRENT_USER_ID,
        email: 'alex.demo@teetar.local',
        lastLoginAt: null,
      },
      display: { ...DEFAULT_DISPLAY },

      ...buildInitialSeedState(),

      signInDemo: (asAdmin = false) =>
        set({
          auth: {
            isAuthenticated: true,
            isDemoMode: true,
            hasCompletedOnboarding: true,
            currentUserId: asAdmin ? DEMO_ADMIN_USER_ID : DEMO_CURRENT_USER_ID,
            email: asAdmin ? 'maya.admin@teetar.local' : 'alex.demo@teetar.local',
            lastLoginAt: new Date().toISOString(),
          },
        }),

      signInWithEmail: (email) => {
        const clean = email.trim().toLowerCase();
        const existing = Object.values(get().profilesById).find(
          (p) => `${p.username}@teetar.local` === clean
        );
        const userId = existing?.id ?? DEMO_CURRENT_USER_ID;
        set({
          auth: {
            isAuthenticated: true,
            isDemoMode: true,
            hasCompletedOnboarding: true,
            currentUserId: userId,
            email: clean,
            lastLoginAt: new Date().toISOString(),
          },
        });
        return { ok: true };
      },

      registerLocalUser: ({ email, displayName, username }) => {
        const cleanUsername = username.trim().toLowerCase();
        const exists = Object.values(get().profilesById).some(
          (p) => p.username.toLowerCase() === cleanUsername
        );
        if (exists) {
          return { ok: false, error: 'That username is already taken in Demo Mode.' };
        }
        const id = `user_${Date.now()}`;
        const newProfile: Profile = {
          id,
          username: cleanUsername,
          displayName: displayName.trim(),
          bio: 'New to Teetar.',
          avatarUrl: '',
          verificationType: 'none',
          role: 'user',
          followerCount: 0,
          followingCount: 0,
          postsCount: 0,
          joinedAt: new Date().toISOString(),
          interests: [],
          preferredLanguages: ['en'],
          source: 'teetar_native',
        };
        set((state) => ({
          profilesById: { ...state.profilesById, [id]: newProfile },
          followedIds: [],
          followerIds: [],
          auth: {
            isAuthenticated: true,
            isDemoMode: true,
            hasCompletedOnboarding: false,
            currentUserId: id,
            email: email.trim().toLowerCase(),
            lastLoginAt: new Date().toISOString(),
          },
        }));
        return { ok: true };
      },

      completeOnboarding: ({
        displayName,
        username,
        avatarUrl,
        interests,
        languages,
        politicsFilter,
        appearance,
      }) => {
        const state = get();
        const uid = state.auth.currentUserId;
        const current = state.profilesById[uid];
        if (!current) return;
        set({
          profilesById: {
            ...state.profilesById,
            [uid]: {
              ...current,
              displayName: displayName.trim() || current.displayName,
              username: username.trim().toLowerCase() || current.username,
              avatarUrl: avatarUrl ?? current.avatarUrl,
              interests,
              preferredLanguages: languages.length > 0 ? languages : ['en'],
            },
          },
          contentFilters: {
            ...state.contentFilters,
            politics: politicsFilter,
          },
          feedPreferences: {
            ...state.feedPreferences,
            languages,
            prioritizedInterests: interests.slice(0, 3),
          },
          display: {
            ...state.display,
            appearance,
          },
          auth: {
            ...state.auth,
            hasCompletedOnboarding: true,
          },
        });
      },

      signOut: () => {
        void signOutSupabase();
        set((state) => ({
          drawerOpen: false,
          auth: {
            ...state.auth,
            isAuthenticated: false,
            lastLoginAt: null,
          },
        }));
      },

      deleteAccount: () => {
        const seed = buildInitialSeedState();
        set({
          ...seed,
          drawerOpen: false,
          auth: {
            isAuthenticated: false,
            isDemoMode: true,
            hasCompletedOnboarding: true,
            currentUserId: DEMO_CURRENT_USER_ID,
            email: 'alex.demo@teetar.local',
            lastLoginAt: null,
          },
        });
      },

      updateDisplay: (patch) =>
        set((state) => ({ display: { ...state.display, ...patch } })),

      updateCurrentProfile: (patch) =>
        set((state) => {
          const uid = state.auth.currentUserId;
          const profile = state.profilesById[uid];
          if (!profile) return state;
          return {
            profilesById: {
              ...state.profilesById,
              [uid]: { ...profile, ...patch },
            },
          };
        }),

      toggleFollow: (targetUserId) =>
        set((state) => {
          if (targetUserId === state.auth.currentUserId) return state;
          const isFollowing = state.followedIds.includes(targetUserId);
          const nextFollowed = isFollowing
            ? state.followedIds.filter((id) => id !== targetUserId)
            : [...state.followedIds, targetUserId];
          const target = state.profilesById[targetUserId];
          const me = state.profilesById[state.auth.currentUserId];
          const updatedProfiles = { ...state.profilesById };
          if (target) {
            updatedProfiles[targetUserId] = {
              ...target,
              followerCount: Math.max(0, target.followerCount + (isFollowing ? -1 : 1)),
            };
          }
          if (me) {
            updatedProfiles[state.auth.currentUserId] = {
              ...me,
              followingCount: Math.max(0, me.followingCount + (isFollowing ? -1 : 1)),
            };
          }
          return { followedIds: nextFollowed, profilesById: updatedProfiles };
        }),

      toggleBlock: (targetUserId) =>
        set((state) => {
          const blocked = state.blockedIds.includes(targetUserId);
          return {
            blockedIds: blocked
              ? state.blockedIds.filter((id) => id !== targetUserId)
              : [...state.blockedIds, targetUserId],
            followedIds: blocked
              ? state.followedIds
              : state.followedIds.filter((id) => id !== targetUserId),
          };
        }),

      toggleMuteAccount: (targetUserId) =>
        set((state) => {
          const muted = state.mutedIds.includes(targetUserId);
          return {
            mutedIds: muted
              ? state.mutedIds.filter((id) => id !== targetUserId)
              : [...state.mutedIds, targetUserId],
          };
        }),

      togglePrioritizeAccount: (targetUserId) =>
        set((state) => {
          const list = state.feedPreferences.prioritizedAccountIds;
          const exists = list.includes(targetUserId);
          return {
            feedPreferences: {
              ...state.feedPreferences,
              prioritizedAccountIds: exists
                ? list.filter((id) => id !== targetUserId)
                : [...list, targetUserId],
            },
          };
        }),

      createPost: ({
        text,
        media = [],
        pollOptions,
        categoryTags = [],
        language = 'en',
        communityId,
        replyToPostId,
        quotedPostId,
      }) => {
        const state = get();
        const uid = state.auth.currentUserId;
        const now = Date.now();

        // Enforce Conversation Quality Mode reply cooldown
        if (replyToPostId && state.conversationQuality.enabled) {
          const cooldownMs = state.conversationQuality.slowModeCooldownSeconds * 1000;
          const lastAt = state.lastReplyTimestampByUser[uid] ?? 0;
          if (cooldownMs > 0 && now - lastAt < cooldownMs) {
            const remaining = Math.ceil((cooldownMs - (now - lastAt)) / 1000);
            return {
              ok: false,
              error: `Conversation Slow Mode active. Wait ${remaining}s before sending another reply.`,
              cooldownRemainingSec: remaining,
            };
          }
        }

        const cleanOptions = (pollOptions ?? []).map((o) => o.trim()).filter(Boolean);
        const parentPost = replyToPostId
          ? state.posts.find((p) => p.id === replyToPostId)
          : undefined;

        const newPost: Post = {
          id: `post_${now}`,
          authorId: uid,
          text: text.trim(),
          media,
          poll:
            cleanOptions.length >= 2
              ? {
                  id: `poll_${now}`,
                  options: cleanOptions.map((label, i) => ({
                    id: `opt_${now}_${i}`,
                    label,
                    votes: 0,
                  })),
                  expiresAt: new Date(now + 86_400_000).toISOString(),
                  totalVotes: 0,
                }
              : undefined,
          replyToPostId,
          rootPostId: parentPost?.rootPostId ?? parentPost?.id,
          quotedPostId,
          communityId,
          categoryTags,
          classificationConfidence: categoryTags.length > 0 ? 'tagged' : 'unclassified',
          language,
          hashtags: extractHashtags(text),
          mentions: extractMentions(text),
          createdAt: new Date(now).toISOString(),
          likeCount: 0,
          replyCount: 0,
          repostCount: 0,
          bookmarkCount: 0,
          viewCount: 1,
          source: 'teetar_native',
          isHostileSuspected: detectHostileTone(text),
          containsExternalLink: detectExternalUrl(text),
        };

        const updatedPosts = state.posts.map((p) => {
          if (p.id === replyToPostId) {
            return { ...p, replyCount: p.replyCount + 1 };
          }
          return p;
        });

        const me = state.profilesById[uid];
        set({
          posts: [newPost, ...updatedPosts],
          lastReplyTimestampByUser: replyToPostId
            ? { ...state.lastReplyTimestampByUser, [uid]: now }
            : state.lastReplyTimestampByUser,
          profilesById: me
            ? {
                ...state.profilesById,
                [uid]: { ...me, postsCount: me.postsCount + 1 },
              }
            : state.profilesById,
        });

        if (isSupabaseConfigured && !state.auth.isDemoMode) {
          void publishNativePostToSupabase(newPost);
        }

        return { ok: true, post: newPost };
      },

      toggleLike: (postId) =>
        set((state) => {
          const liked = state.likedPostIds.includes(postId);
          return {
            likedPostIds: liked
              ? state.likedPostIds.filter((id) => id !== postId)
              : [...state.likedPostIds, postId],
            posts: state.posts.map((p) =>
              p.id === postId
                ? { ...p, likeCount: Math.max(0, p.likeCount + (liked ? -1 : 1)) }
                : p
            ),
          };
        }),

      toggleRepost: (postId) =>
        set((state) => {
          const reposted = state.repostedPostIds.includes(postId);
          return {
            repostedPostIds: reposted
              ? state.repostedPostIds.filter((id) => id !== postId)
              : [...state.repostedPostIds, postId],
            posts: state.posts.map((p) =>
              p.id === postId
                ? { ...p, repostCount: Math.max(0, p.repostCount + (reposted ? -1 : 1)) }
                : p
            ),
          };
        }),

      toggleBookmark: (postId, folderId) =>
        set((state) => {
          const bookmarked = state.bookmarkedPostIds.includes(postId);
          const nextMap = { ...state.bookmarkFolderMap };
          if (bookmarked) {
            delete nextMap[postId];
          } else if (folderId) {
            nextMap[postId] = folderId;
          }
          return {
            bookmarkedPostIds: bookmarked
              ? state.bookmarkedPostIds.filter((id) => id !== postId)
              : [...state.bookmarkedPostIds, postId],
            bookmarkFolderMap: nextMap,
            posts: state.posts.map((p) =>
              p.id === postId
                ? { ...p, bookmarkCount: Math.max(0, p.bookmarkCount + (bookmarked ? -1 : 1)) }
                : p
            ),
          };
        }),

      createBookmarkFolder: (name, description) => {
        const folder: BookmarkFolder = {
          id: `folder_${Date.now()}`,
          name: name.trim(),
          description: description?.trim(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ bookmarkFolders: [...state.bookmarkFolders, folder] }));
        return folder;
      },

      assignBookmarkToFolder: (postId, folderId) =>
        set((state) => ({
          bookmarkedPostIds: state.bookmarkedPostIds.includes(postId)
            ? state.bookmarkedPostIds
            : [...state.bookmarkedPostIds, postId],
          bookmarkFolderMap: { ...state.bookmarkFolderMap, [postId]: folderId },
        })),

      votePoll: (postId, optionId) =>
        set((state) => ({
          posts: state.posts.map((p) => {
            if (p.id !== postId || !p.poll || p.poll.userVotedOptionId) return p;
            return {
              ...p,
              poll: {
                ...p.poll,
                userVotedOptionId: optionId,
                totalVotes: p.poll.totalVotes + 1,
                options: p.poll.options.map((opt) =>
                  opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
                ),
              },
            };
          }),
        })),

      markPostViewed: (postId) =>
        set((state) => {
          if (state.viewedPostIds.includes(postId)) return state;
          return { viewedPostIds: [...state.viewedPostIds.slice(-250), postId] };
        }),

      updateFeedPreferences: (patch) =>
        set((state) => ({
          feedPreferences: { ...state.feedPreferences, ...patch },
        })),

      saveCustomFeed: (config) =>
        set((state) => {
          const exists = state.feedPreferences.customFeeds.some((f) => f.id === config.id);
          const customFeeds = exists
            ? state.feedPreferences.customFeeds.map((f) => (f.id === config.id ? config : f))
            : [...state.feedPreferences.customFeeds, config];
          return {
            feedPreferences: {
              ...state.feedPreferences,
              customFeeds,
              activeCustomFeedId: config.id,
            },
          };
        }),

      resetFeedPreferences: () =>
        set({
          feedPreferences: { ...DEFAULT_FEED_PREFS },
          hiddenTopicIds: [],
          topicFeedbackScores: {},
        }),

      recordTopicFeedback: (topic, delta) =>
        set((state) => {
          const key = topic.toLowerCase();
          return {
            topicFeedbackScores: {
              ...state.topicFeedbackScores,
              [key]: (state.topicFeedbackScores[key] ?? 0) + delta,
            },
          };
        }),

      hideTopic: (topic) =>
        set((state) => ({
          hiddenTopicIds: Array.from(new Set([...state.hiddenTopicIds, topic.toLowerCase()])),
        })),

      unhideTopic: (topic) =>
        set((state) => ({
          hiddenTopicIds: state.hiddenTopicIds.filter((t) => t !== topic.toLowerCase()),
        })),

      setContentFilter: (category, action) =>
        set((state) => ({
          contentFilters: { ...state.contentFilters, [category]: action },
        })),

      addMutedKeyword: (term, matchType, duration) => {
        const clean = term.trim();
        if (!clean) return;
        const durationMs =
          duration === '24h'
            ? 86_400_000
            : duration === '7d'
              ? 7 * 86_400_000
              : duration === '30d'
                ? 30 * 86_400_000
                : null;
        const kw: MutedKeyword = {
          id: `kw_${Date.now()}`,
          term: clean,
          matchType,
          duration,
          createdAt: new Date().toISOString(),
          expiresAt: durationMs ? new Date(Date.now() + durationMs).toISOString() : null,
        };
        set((state) => ({ mutedKeywords: [kw, ...state.mutedKeywords] }));
      },

      removeMutedKeyword: (id) =>
        set((state) => ({
          mutedKeywords: state.mutedKeywords.filter((k) => k.id !== id),
        })),

      createList: (name, description, isPrivate) =>
        set((state) => ({
          lists: [
            {
              id: `list_${Date.now()}`,
              name: name.trim(),
              description: description.trim(),
              isPrivate,
              memberIds: [],
              createdAt: new Date().toISOString(),
            },
            ...state.lists,
          ],
        })),

      toggleListMember: (listId, userId) =>
        set((state) => ({
          lists: state.lists.map((l) => {
            if (l.id !== listId) return l;
            const has = l.memberIds.includes(userId);
            return {
              ...l,
              memberIds: has
                ? l.memberIds.filter((id) => id !== userId)
                : [...l.memberIds, userId],
            };
          }),
        })),

      toggleJoinCommunity: (communityId) =>
        set((state) => {
          const joined = state.joinedCommunityIds.includes(communityId);
          const uid = state.auth.currentUserId;
          return {
            joinedCommunityIds: joined
              ? state.joinedCommunityIds.filter((id) => id !== communityId)
              : [...state.joinedCommunityIds, communityId],
            communities: state.communities.map((c) => {
              if (c.id !== communityId) return c;
              return {
                ...c,
                memberCount: Math.max(0, c.memberCount + (joined ? -1 : 1)),
                memberIds: joined
                  ? c.memberIds.filter((id) => id !== uid)
                  : Array.from(new Set([...c.memberIds, uid])),
              };
            }),
          };
        }),

      createCommunity: ({ name, description, category, privacy, guidelines }) => {
        const uid = get().auth.currentUserId;
        const comm: Community = {
          id: `comm_${Date.now()}`,
          name: name.trim(),
          slug: name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          description: description.trim(),
          category,
          coverUrl: `https://picsum.photos/seed/comm-${Date.now()}/900/320`,
          memberCount: 1,
          memberIds: [uid],
          moderatorIds: [uid],
          guidelines,
          privacy,
          pinnedPostIds: [],
          events: [],
          notificationPreference: 'all',
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          communities: [comm, ...state.communities],
          joinedCommunityIds: [comm.id, ...state.joinedCommunityIds],
        }));
        return comm;
      },

      rsvpCommunityEvent: (communityId, eventId, response) =>
        set((state) => {
          const uid = state.auth.currentUserId;
          return {
            communities: state.communities.map((c) => {
              if (c.id !== communityId) return c;
              return {
                ...c,
                events: c.events.map((ev) => {
                  if (ev.id !== eventId) return ev;
                  const attending = response === 'going';
                  const attendees = attending
                    ? Array.from(new Set([...ev.attendeeIds, uid]))
                    : ev.attendeeIds.filter((id) => id !== uid);
                  return { ...ev, userResponse: response, attendeeIds: attendees };
                }),
              };
            }),
          };
        }),

      setCommunityNotificationPref: (communityId, pref) =>
        set((state) => ({
          communities: state.communities.map((c) =>
            c.id === communityId ? { ...c, notificationPreference: pref } : c
          ),
        })),

      sendMessage: ({ conversationId, text, attachmentUrl, replyToMessageId }) => {
        const uid = get().auth.currentUserId;
        const susp = detectSuspiciousMessage(text);
        const msg: DirectMessage = {
          id: `msg_${Date.now()}`,
          conversationId,
          senderId: uid,
          text: text.trim(),
          attachmentUrl,
          attachmentType: attachmentUrl ? 'image' : undefined,
          replyToMessageId,
          reactions: [],
          isSuspicious: susp.suspicious,
          suspiciousReason: susp.reason,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          messages: [...state.messages, msg],
          conversations: state.conversations.map((c) =>
            c.id === conversationId ? { ...c, lastMessageAt: msg.createdAt } : c
          ),
        }));
        return msg;
      },

      editMessage: (messageId, nextText) =>
        set((state) => ({
          messages: state.messages.map((m) =>
            m.id === messageId
              ? { ...m, text: nextText.trim(), editedAt: new Date().toISOString() }
              : m
          ),
        })),

      deleteMessage: (messageId) =>
        set((state) => ({
          messages: state.messages.map((m) =>
            m.id === messageId
              ? { ...m, text: 'Message deleted', deletedAt: new Date().toISOString() }
              : m
          ),
        })),

      toggleMessageReaction: (messageId, emoji) =>
        set((state) => {
          const uid = state.auth.currentUserId;
          return {
            messages: state.messages.map((m) => {
              if (m.id !== messageId) return m;
              const existing = m.reactions.find((r) => r.emoji === emoji);
              if (!existing) {
                return { ...m, reactions: [...m.reactions, { emoji, userIds: [uid] }] };
              }
              const has = existing.userIds.includes(uid);
              const nextUsers = has
                ? existing.userIds.filter((id) => id !== uid)
                : [...existing.userIds, uid];
              return {
                ...m,
                reactions:
                  nextUsers.length === 0
                    ? m.reactions.filter((r) => r.emoji !== emoji)
                    : m.reactions.map((r) =>
                        r.emoji === emoji ? { ...r, userIds: nextUsers } : r
                      ),
              };
            }),
          };
        }),

      startConversationWith: (targetUserId) => {
        const state = get();
        const uid = state.auth.currentUserId;
        const existing = state.conversations.find(
          (c) =>
            !c.isGroup &&
            c.participantIds.includes(uid) &&
            c.participantIds.includes(targetUserId)
        );
        if (existing) return existing;
        const conv: Conversation = {
          id: `conv_${Date.now()}`,
          isGroup: false,
          category: 'primary',
          participantIds: [uid, targetUserId],
          lastMessageAt: new Date().toISOString(),
          unreadCount: 0,
          isMuted: false,
          readReceiptsEnabled: true,
          typingIndicatorsEnabled: true,
        };
        set({ conversations: [conv, ...state.conversations] });
        return conv;
      },

      updateConversationSettings: (conversationId, patch) =>
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === conversationId ? { ...c, ...patch } : c
          ),
        })),

      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, isRead: true } : n
          ),
        })),

      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
        })),

      updateNotificationPreferences: (patch) =>
        set((state) => ({
          notificationPreferences: { ...state.notificationPreferences, ...patch },
        })),

      updateSafetySettings: (patch) =>
        set((state) => ({
          safetySettings: { ...state.safetySettings, ...patch },
        })),

      enableSafetyMode: () =>
        set((state) => {
          const prev = state.safetySettings;
          if (prev.safetyModeEnabled) return state;
          return {
            safetySettings: {
              ...prev,
              safetyModeEnabled: true,
              safetyModePreSnapshot: {
                replyPermission: prev.replyPermission,
                mentionPermission: prev.mentionPermission,
                dmPermission: prev.dmPermission,
                mediaTagPermission: prev.mediaTagPermission,
                groupAddPermission: prev.groupAddPermission,
              },
              replyPermission: 'following',
              mentionPermission: 'following',
              dmPermission: 'following',
              mediaTagPermission: 'following',
              groupAddPermission: 'following',
            },
            contentFilters: {
              ...state.contentFilters,
              crypto: 'hide',
              promotional: 'hide',
            },
          };
        }),

      disableSafetyMode: () =>
        set((state) => {
          const prev = state.safetySettings;
          const snap = prev.safetyModePreSnapshot;
          return {
            safetySettings: {
              ...prev,
              safetyModeEnabled: false,
              replyPermission: snap?.replyPermission ?? 'everyone',
              mentionPermission: snap?.mentionPermission ?? 'everyone',
              dmPermission: snap?.dmPermission ?? 'requests',
              mediaTagPermission: snap?.mediaTagPermission ?? 'following',
              groupAddPermission: snap?.groupAddPermission ?? 'following',
              safetyModePreSnapshot: undefined,
            },
          };
        }),

      updateConversationQuality: (patch) =>
        set((state) => ({
          conversationQuality: { ...state.conversationQuality, ...patch },
        })),

      rateContextCard: (cardId, rating) =>
        set((state) => ({
          contextCards: state.contextCards.map((c) => {
            if (c.id !== cardId) return c;
            const prev = c.userRating;
            let helpful = c.helpfulCount;
            let notHelpful = c.notHelpfulCount;
            if (prev === 'helpful') helpful = Math.max(0, helpful - 1);
            if (prev === 'not_helpful') notHelpful = Math.max(0, notHelpful - 1);
            const nextRating = prev === rating ? null : rating;
            if (nextRating === 'helpful') helpful += 1;
            if (nextRating === 'not_helpful') notHelpful += 1;
            return {
              ...c,
              helpfulCount: helpful,
              notHelpfulCount: notHelpful,
              userRating: nextRating,
            };
          }),
        })),

      submitContextCard: ({ postId, classification, summary, sourceLabel, sourceUrl }) => {
        const state = get();
        const me = state.profilesById[state.auth.currentUserId];
        const existing = state.contextCards.find((c) => c.postId === postId);
        const newSource =
          sourceUrl && sourceUrl.trim()
            ? [
                {
                  id: `src_${Date.now()}`,
                  label: sourceLabel?.trim() || sourceUrl.trim(),
                  url: sourceUrl.trim(),
                },
              ]
            : [];

        if (existing) {
          const updated: ContextCard = {
            ...existing,
            classification,
            summary: summary.trim(),
            sources: [...existing.sources, ...newSource],
            revisions: [
              ...existing.revisions,
              {
                id: `rev_${Date.now()}`,
                summary: summary.trim(),
                updatedByUsername: me?.username ?? 'demo_user',
                updatedAt: new Date().toISOString(),
                note: 'Community context revision submitted.',
              },
            ],
          };
          set({
            contextCards: state.contextCards.map((c) => (c.id === existing.id ? updated : c)),
          });
          return updated;
        }

        const created: ContextCard = {
          id: `ctx_${Date.now()}`,
          postId,
          classification,
          summary: summary.trim(),
          sources: newSource,
          helpfulCount: 1,
          notHelpfulCount: 0,
          userRating: 'helpful',
          diverseAgreementScore: 0.5,
          isReviewedByModeration: false,
          revisions: [
            {
              id: `rev_${Date.now()}`,
              summary: summary.trim(),
              updatedByUsername: me?.username ?? 'demo_user',
              updatedAt: new Date().toISOString(),
              note: 'Initial community submission (pending diverse contributor agreement).',
            },
          ],
          createdAt: new Date().toISOString(),
        };
        set({
          contextCards: [created, ...state.contextCards],
          posts: state.posts.map((p) =>
            p.id === postId ? { ...p, contextCardId: created.id } : p
          ),
        });
        return created;
      },

      submitReport: ({ targetType, targetId, targetSummary, reason, details }) => {
        const nowIso = new Date().toISOString();
        const ref = generateReportRef();
        const report: ModerationReport = {
          id: `rep_${Date.now()}`,
          referenceNumber: ref,
          reporterId: get().auth.currentUserId,
          targetType,
          targetId,
          targetSummary,
          reason,
          details: details.trim(),
          status: 'submitted',
          updates: [
            {
              id: `ru_${Date.now()}`,
              status: 'submitted',
              note: `Report received with reference ${ref}. Queued for simulated demo review.`,
              isAutomated: true,
              createdAt: nowIso,
            },
          ],
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        set((state) => ({
          reports: [report, ...state.reports],
          notifications: [
            {
              id: `notif_rep_${Date.now()}`,
              category: 'moderation',
              title: `Report ${ref} submitted`,
              body: `We received your ${reason.replace(/_/g, ' ')} report.`,
              reportId: report.id,
              createdAt: nowIso,
              isRead: false,
              source: 'teetar_native',
            },
            ...state.notifications,
          ],
        }));
        return report;
      },

      submitAppeal: ({ reportId, explanation, supportingInfo }) => {
        const state = get();
        const report = state.reports.find((r) => r.id === reportId);
        if (!report) return null;
        const nowIso = new Date().toISOString();
        const appeal: ModerationAppeal = {
          id: `app_${Date.now()}`,
          reportId,
          referenceNumber: report.referenceNumber,
          appellantId: state.auth.currentUserId,
          explanation: explanation.trim(),
          supportingInfo: supportingInfo?.trim(),
          status: 'submitted',
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        set({ appeals: [appeal, ...state.appeals] });
        return appeal;
      },

      submitVerificationApp: ({
        requestedType,
        fullNameOrOrg,
        category,
        referenceUrl,
        statement,
      }) => {
        const nowIso = new Date().toISOString();
        const app: VerificationApplication = {
          id: `ver_${Date.now()}`,
          userId: get().auth.currentUserId,
          requestedType,
          fullNameOrOrg: fullNameOrOrg.trim(),
          category: category.trim(),
          referenceUrl: referenceUrl?.trim(),
          statement: statement.trim(),
          status: 'submitted',
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        set((state) => ({
          verificationApplications: [app, ...state.verificationApplications],
        }));
        return app;
      },

      adminReviewReport: (reportId, nextStatus, note, restrictionDuration) => {
        const state = get();
        const actor = state.profilesById[state.auth.currentUserId];
        if (!actor || (actor.role !== 'admin' && actor.role !== 'moderator')) {
          return {
            ok: false,
            error: 'Unauthorised: administrator or moderator privileges required.',
          };
        }
        const nowIso = new Date().toISOString();
        const target = state.reports.find((r) => r.id === reportId);
        if (!target) return { ok: false, error: 'Report not found.' };

        set({
          reports: state.reports.map((r) => {
            if (r.id !== reportId) return r;
            return {
              ...r,
              status: nextStatus,
              updatedAt: nowIso,
              updates: [
                ...r.updates,
                {
                  id: `ru_${Date.now()}`,
                  status: nextStatus,
                  note: note.trim(),
                  isAutomated: false,
                  createdAt: nowIso,
                },
              ],
              actionTaken:
                nextStatus === 'action_taken'
                  ? {
                      id: `act_${Date.now()}`,
                      reason: note.trim(),
                      guideline: `Teetar Policy — ${r.reason.replace(/_/g, ' ')}`,
                      associatedContentSummary: r.targetSummary,
                      restrictionDuration: restrictionDuration ?? 'Warning / Discovery suppression',
                      isAutomated: false,
                      actorLabel: `Simulated Demo Moderator (@${actor.username})`,
                      createdAt: nowIso,
                    }
                  : r.actionTaken,
            };
          }),
          adminAuditLogs: [
            {
              id: `audit_${Date.now()}`,
              adminUsername: actor.username,
              action: `Updated report ${target.referenceNumber} -> ${nextStatus}`,
              targetSummary: note.trim(),
              createdAt: nowIso,
            },
            ...state.adminAuditLogs,
          ],
        });
        return { ok: true };
      },

      adminReviewAppeal: (appealId, nextStatus, outcomeNote) => {
        const state = get();
        const actor = state.profilesById[state.auth.currentUserId];
        if (!actor || (actor.role !== 'admin' && actor.role !== 'moderator')) {
          return {
            ok: false,
            error: 'Unauthorised: administrator privileges required.',
          };
        }
        const nowIso = new Date().toISOString();
        const appeal = state.appeals.find((a) => a.id === appealId);
        if (!appeal) return { ok: false, error: 'Appeal not found.' };

        set({
          appeals: state.appeals.map((a) =>
            a.id === appealId
              ? { ...a, status: nextStatus, outcomeNote: outcomeNote.trim(), updatedAt: nowIso }
              : a
          ),
          adminAuditLogs: [
            {
              id: `audit_${Date.now()}`,
              adminUsername: actor.username,
              action: `Appeal ${appeal.referenceNumber} -> ${nextStatus}`,
              targetSummary: outcomeNote.trim(),
              createdAt: nowIso,
            },
            ...state.adminAuditLogs,
          ],
        });
        return { ok: true };
      },

      adminReviewVerification: (appId, nextStatus, explanation) => {
        const state = get();
        const actor = state.profilesById[state.auth.currentUserId];
        if (!actor || (actor.role !== 'admin' && actor.role !== 'moderator')) {
          return {
            ok: false,
            error: 'Unauthorised: administrator privileges required.',
          };
        }
        const nowIso = new Date().toISOString();
        const app = state.verificationApplications.find((v) => v.id === appId);
        if (!app) return { ok: false, error: 'Application not found.' };

        const targetProfile = state.profilesById[app.userId];
        const nextProfiles = { ...state.profilesById };
        if (nextStatus === 'approved' && targetProfile && targetProfile.source !== 'live_x') {
          nextProfiles[app.userId] = {
            ...targetProfile,
            verificationType: app.requestedType,
            verificationNote: explanation.trim(),
          };
        }

        set({
          profilesById: nextProfiles,
          verificationApplications: state.verificationApplications.map((v) =>
            v.id === appId
              ? {
                  ...v,
                  status: nextStatus,
                  decisionExplanation: explanation.trim(),
                  updatedAt: nowIso,
                }
              : v
          ),
          adminAuditLogs: [
            {
              id: `audit_${Date.now()}`,
              adminUsername: actor.username,
              action: `Verification (${app.fullNameOrOrg}) -> ${nextStatus}`,
              targetSummary: explanation.trim(),
              createdAt: nowIso,
            },
            ...state.adminAuditLogs,
          ],
        });
        return { ok: true };
      },

      hideTrend: (trendId) =>
        set((state) => ({
          hiddenTrendIds: Array.from(new Set([...state.hiddenTrendIds, trendId])),
        })),

      addSearchQuery: (q) =>
        set((state) => {
          const clean = q.trim();
          if (!clean) return state;
          const filtered = state.recentSearches.filter((item) => item !== clean);
          return { recentSearches: [clean, ...filtered].slice(0, 12) };
        }),

      toggleSavedSearch: (q) =>
        set((state) => {
          const clean = q.trim();
          if (!clean) return state;
          const exists = state.savedSearches.includes(clean);
          return {
            savedSearches: exists
              ? state.savedSearches.filter((s) => s !== clean)
              : [clean, ...state.savedSearches],
          };
        }),

      clearSearchHistory: () => set({ recentSearches: [] }),

      updateDigestPreferences: (patch) =>
        set((state) => ({
          digestPreferences: { ...state.digestPreferences, ...patch },
        })),

      generateDigestNow: (period = 'on_demand') => {
        const state = get();
        const limit = state.digestPreferences.itemCount;
        const followedSet = new Set(state.followedIds);
        const prioritizedSet = new Set(state.digestPreferences.prioritizedAccountIds);
        const joinedSet = new Set(state.joinedCommunityIds);
        const bookmarkedSet = new Set(state.bookmarkedPostIds);

        const items: DailyDigest['items'] = [];
        const usedIds = new Set<string>();

        const pushPost = (
          p: Post,
          section: DailyDigest['items'][number]['section'],
          titlePrefix: string
        ) => {
          if (items.length >= limit || usedIds.has(p.id) || p.isSponsored) return;
          const author = state.profilesById[p.authorId];
          if (!author) return;
          usedIds.add(p.id);
          items.push({
            id: `dig_item_${p.id}`,
            section,
            postId: p.id,
            title: `${titlePrefix}: ${author.displayName}`,
            summary: p.text.slice(0, 130) + (p.text.length > 130 ? '…' : ''),
            authorUsername: author.username,
          });
        };

        for (const p of state.posts) {
          if (prioritizedSet.has(p.authorId)) pushPost(p, 'prioritized', 'Priority');
        }
        for (const p of state.posts) {
          if (bookmarkedSet.has(p.id)) pushPost(p, 'bookmarked', 'Unread Bookmark');
        }
        for (const p of state.posts) {
          if (p.communityId && joinedSet.has(p.communityId)) pushPost(p, 'community', 'Community');
        }
        for (const p of state.posts) {
          if (followedSet.has(p.authorId)) pushPost(p, 'followed', 'Followed');
        }

        const digest: DailyDigest = {
          id: `digest_${Date.now()}`,
          period,
          generatedAt: new Date().toISOString(),
          items,
        };
        set({ digests: [digest, ...state.digests.slice(0, 9)] });
        return digest;
      },

      updateAdPreferences: (patch) =>
        set((state) => ({
          adPreferences: { ...state.adPreferences, ...patch },
        })),

      hideAd: (postId) =>
        set((state) => ({
          adPreferences: {
            ...state.adPreferences,
            hiddenAdIds: Array.from(new Set([...state.adPreferences.hiddenAdIds, postId])),
          },
        })),

      reportAd: (postId, reason) => {
        set((state) => ({
          adPreferences: {
            ...state.adPreferences,
            reportedAdIds: Array.from(new Set([...state.adPreferences.reportedAdIds, postId])),
          },
        }));
        return get().submitReport({
          targetType: 'ad',
          targetId: postId,
          targetSummary: `Sponsored post ${postId}`,
          reason: 'other',
          details: reason,
        });
      },

      updateApiBudget: (patch) =>
        set((state) => ({
          apiBudget: { ...state.apiBudget, ...patch },
        })),

      appendApiUsageLog: (log) =>
        set((state) => ({
          apiBudget: {
            ...state.apiBudget,
            requestsUsedToday:
              log.status === 'success'
                ? state.apiBudget.requestsUsedToday + 1
                : state.apiBudget.requestsUsedToday,
            estimatedSpendTodayUsd: Number(
              (state.apiBudget.estimatedSpendTodayUsd + log.estimatedCostUsd).toFixed(4)
            ),
            lastError: log.status === 'error' ? log.message : state.apiBudget.lastError,
            logs: [log, ...state.apiBudget.logs].slice(0, 50),
          },
        })),

      resetDemoData: () => {
        const seed = buildInitialSeedState();
        set((state) => ({
          ...seed,
          // Preserve live_x posts if any were loaded, reset only demo records
          posts: [
            ...state.posts.filter((p) => p.source === 'live_x'),
            ...seed.posts,
          ],
          auth: {
            ...state.auth,
            isDemoMode: true,
            currentUserId: DEMO_CURRENT_USER_ID,
            hasCompletedOnboarding: true,
          },
        }));
      },
    }),
    {
      name: 'teetar-store-v1',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        if (state) {
          useTeetarStore.setState({ _hasHydrated: true });
        }
      },
    }
  )
);
