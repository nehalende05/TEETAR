export type ContentSource = 'teetar_native' | 'demo' | 'live_x';

export type VerificationType =
  | 'none'
  | 'individual'
  | 'organization'
  | 'government'
  | 'premium'
  | 'bot'
  | 'parody';

export type UserRole = 'user' | 'moderator' | 'admin';

export type InterestCategory =
  | 'Technology'
  | 'Design'
  | 'Art'
  | 'Music'
  | 'Sports'
  | 'Gaming'
  | 'Entertainment'
  | 'Education'
  | 'Business'
  | 'Science'
  | 'Photography'
  | 'Travel'
  | 'Local communities';

export type ContentFilterCategory =
  | 'politics'
  | 'sports'
  | 'celebrity'
  | 'entertainment'
  | 'crypto'
  | 'explicit'
  | 'violence'
  | 'spoilers'
  | 'promotional'
  | 'memes'
  | string;

export type ContentFilterAction = 'show' | 'less' | 'blur' | 'hide';

export type MuteDuration = '24h' | '7d' | '30d' | 'forever';

export interface Profile {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  location?: string;
  website?: string;
  avatarUrl: string;
  coverUrl?: string;
  verificationType: VerificationType;
  verificationNote?: string;
  organizationAffiliation?: string;
  role: UserRole;
  followerCount: number;
  followingCount: number;
  postsCount: number;
  joinedAt: string;
  interests: InterestCategory[];
  preferredLanguages: string[];
  source: ContentSource;
  externalUserId?: string;
  externalProfileUrl?: string;
  isSpamSuspected?: boolean;
}

export interface PostMedia {
  id: string;
  type: 'image' | 'video';
  url: string;
  thumbnailUrl?: string;
  altText?: string;
  aspectRatio?: number;
  width?: number;
  height?: number;
}

export interface PollOption {
  id: string;
  label: string;
  votes: number;
}

export interface Poll {
  id: string;
  options: PollOption[];
  expiresAt: string;
  totalVotes: number;
  userVotedOptionId?: string;
}

export interface RecommendationMeta {
  reasonCode:
    | 'followed_topic'
    | 'selected_interest'
    | 'frequent_interaction'
    | 'followed_engaged'
    | 'joined_community'
    | 'regional_trend';
  reasonLabel: string;
  relatedTopic?: string;
  relatedActorUsername?: string;
}

export interface AdMetadata {
  advertiserName: string;
  category: string;
  whySeeing: string;
  targetUrl?: string;
}

export interface Post {
  id: string;
  authorId: string;
  text: string;
  media: PostMedia[];
  poll?: Poll;
  replyToPostId?: string;
  rootPostId?: string;
  quotedPostId?: string;
  repostedPostId?: string;
  communityId?: string;
  categoryTags: ContentFilterCategory[];
  classificationConfidence: 'tagged' | 'rule_matched' | 'unclassified';
  language: string;
  hashtags: string[];
  mentions: string[];
  createdAt: string;
  likeCount: number;
  replyCount: number;
  repostCount: number;
  bookmarkCount: number;
  viewCount: number;
  source: ContentSource;
  externalPostId?: string;
  externalUrl?: string;
  recommendationMeta?: RecommendationMeta;
  isSponsored?: boolean;
  adMetadata?: AdMetadata;
  contextCardId?: string;
  isPinnedInCommunity?: boolean;
  isSpamSuspected?: boolean;
  isHostileSuspected?: boolean;
  containsExternalLink?: boolean;
}

export type FeedTabKey = 'following' | 'for_you' | 'discover' | 'communities' | 'custom';

export interface CustomFeedConfig {
  id: string;
  name: string;
  accountIds: string[];
  topics: string[];
  languages: string[];
  mediaTypes: {
    text: boolean;
    images: boolean;
    videos: boolean;
    polls: boolean;
  };
  chronological: boolean;
}

export interface FeedPreferences {
  activeFeed: FeedTabKey;
  algorithmRatio: number; // 0 to 100 (% recommended / discovery content)
  chronologicalSort: boolean;
  hideReposts: boolean;
  hideQuotePosts: boolean;
  hideSuggestedAccounts: boolean;
  hideRecommendedPosts: boolean;
  hideViewedPosts: boolean;
  languages: string[];
  prioritizedAccountIds: string[];
  prioritizedInterests: string[];
  mediaFilters: {
    text: boolean;
    images: boolean;
    videos: boolean;
    polls: boolean;
  };
  reduceRepetitiveContent: boolean;
  activeCustomFeedId: string;
  customFeeds: CustomFeedConfig[];
}

export interface MutedKeyword {
  id: string;
  term: string;
  matchType: 'word' | 'phrase' | 'hashtag' | 'topic';
  duration: MuteDuration;
  createdAt: string;
  expiresAt: string | null;
}

export interface BookmarkFolder {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
}

export interface UserList {
  id: string;
  name: string;
  description: string;
  isPrivate: boolean;
  memberIds: string[];
  createdAt: string;
}

export type CommunityPrivacy = 'public' | 'restricted' | 'private';

export interface CommunityEvent {
  id: string;
  communityId: string;
  title: string;
  description: string;
  startsAt: string;
  locationLabel: string;
  attendeeIds: string[];
  userResponse?: 'going' | 'interested' | null;
}

export interface Community {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: InterestCategory;
  coverUrl: string;
  memberCount: number;
  memberIds: string[];
  moderatorIds: string[];
  guidelines: string[];
  privacy: CommunityPrivacy;
  pinnedPostIds: string[];
  events: CommunityEvent[];
  notificationPreference: 'all' | 'highlights' | 'muted';
  createdAt: string;
}

export type InboxCategory = 'primary' | 'requests' | 'groups' | 'spam' | 'archived';

export interface MessageReaction {
  emoji: string;
  userIds: string[];
}

export interface DirectMessage {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  attachmentUrl?: string;
  attachmentType?: 'image' | 'video';
  replyToMessageId?: string;
  reactions: MessageReaction[];
  editedAt?: string;
  deletedAt?: string;
  isSuspicious?: boolean;
  suspiciousReason?: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  title?: string;
  isGroup: boolean;
  category: InboxCategory;
  participantIds: string[];
  lastMessageAt: string;
  unreadCount: number;
  isMuted: boolean;
  readReceiptsEnabled: boolean;
  typingIndicatorsEnabled: boolean;
}

export type NotificationCategory =
  | 'all'
  | 'mentions'
  | 'replies'
  | 'messages'
  | 'communities'
  | 'security'
  | 'moderation';

export interface NotificationItem {
  id: string;
  category: Exclude<NotificationCategory, 'all'>;
  title: string;
  body: string;
  actorId?: string;
  postId?: string;
  communityId?: string;
  reportId?: string;
  createdAt: string;
  isRead: boolean;
  source: ContentSource;
}

export interface NotificationPreferences {
  mentions: boolean;
  replies: boolean;
  messages: boolean;
  communities: boolean;
  securityAlerts: boolean;
  moderationUpdates: boolean;
  promotionalNotifications: boolean; // disabled by default
  batchingEnabled: boolean;
  quietHoursEnabled: boolean;
  quietHoursStart: string; // HH:mm
  quietHoursEnd: string;   // HH:mm
  priorityAccountsOnly: boolean;
  dailySummaryEnabled: boolean;
}

export interface ContextSource {
  id: string;
  label: string;
  url: string;
  publishedAt?: string;
}

export interface ContextRevision {
  id: string;
  summary: string;
  updatedByUsername: string;
  updatedAt: string;
  note: string;
}

export type ContextClassification =
  | 'supported_fact'
  | 'opinion'
  | 'disputed'
  | 'unverified';

export interface ContextCard {
  id: string;
  postId: string;
  classification: ContextClassification;
  summary: string;
  correction?: string;
  backgroundInfo?: string;
  sources: ContextSource[];
  helpfulCount: number;
  notHelpfulCount: number;
  userRating?: 'helpful' | 'not_helpful' | null;
  diverseAgreementScore: number;
  isReviewedByModeration: boolean;
  revisions: ContextRevision[];
  createdAt: string;
}

export type ReportReason =
  | 'harassment'
  | 'hate_speech'
  | 'spam'
  | 'impersonation'
  | 'scams'
  | 'threats'
  | 'misleading_information'
  | 'sensitive_content'
  | 'other';

export type ReportStatus =
  | 'submitted'
  | 'under_review'
  | 'additional_information_required'
  | 'resolved'
  | 'no_violation_found'
  | 'action_taken';

export interface ReportUpdate {
  id: string;
  status: ReportStatus;
  note: string;
  isAutomated: boolean;
  createdAt: string;
}

export interface ModerationActionRecord {
  id: string;
  reason: string;
  guideline: string;
  associatedContentSummary: string;
  restrictionDuration: string;
  isAutomated: boolean;
  actorLabel: string;
  createdAt: string;
}

export interface ModerationReport {
  id: string;
  referenceNumber: string;
  reporterId: string;
  targetType: 'post' | 'profile' | 'message' | 'community' | 'context_card' | 'ad';
  targetId: string;
  targetSummary: string;
  reason: ReportReason;
  details: string;
  status: ReportStatus;
  updates: ReportUpdate[];
  actionTaken?: ModerationActionRecord;
  createdAt: string;
  updatedAt: string;
}

export type AppealStatus = 'submitted' | 'under_review' | 'approved' | 'rejected';

export interface ModerationAppeal {
  id: string;
  reportId: string;
  referenceNumber: string;
  appellantId: string;
  explanation: string;
  supportingInfo?: string;
  status: AppealStatus;
  outcomeNote?: string;
  createdAt: string;
  updatedAt: string;
}

export type VerificationAppStatus = 'submitted' | 'under_review' | 'approved' | 'rejected';

export interface VerificationApplication {
  id: string;
  userId: string;
  requestedType: Exclude<VerificationType, 'none' | 'premium'>;
  fullNameOrOrg: string;
  category: string;
  referenceUrl?: string;
  statement: string;
  status: VerificationAppStatus;
  decisionExplanation?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SafetySettings {
  replyPermission: 'everyone' | 'following' | 'mentioned';
  mentionPermission: 'everyone' | 'following' | 'none';
  dmPermission: 'everyone' | 'following' | 'requests' | 'none';
  mediaTagPermission: 'everyone' | 'following' | 'none';
  groupAddPermission: 'everyone' | 'following' | 'none';
  discoverableByContact: boolean;
  safetyModeEnabled: boolean;
  safetyModePreSnapshot?: {
    replyPermission: SafetySettings['replyPermission'];
    mentionPermission: SafetySettings['mentionPermission'];
    dmPermission: SafetySettings['dmPermission'];
    mediaTagPermission: SafetySettings['mediaTagPermission'];
    groupAddPermission: SafetySettings['groupAddPermission'];
  };
}

export type ReplySortMode = 'quality' | 'recent' | 'liked' | 'relevant' | 'followed';

export interface ConversationQualitySettings {
  enabled: boolean;
  defaultReplySort: ReplySortMode;
  slowModeCooldownSeconds: number;
  hidePublicEngagementCounts: boolean;
  readBeforeShareReminders: boolean;
  reconsiderationPrompts: boolean;
  filterDuplicatesAndSpam: boolean;
}

export interface DigestItem {
  id: string;
  section: 'followed' | 'trending' | 'community' | 'bookmarked' | 'prioritized';
  postId: string;
  title: string;
  summary: string;
  authorUsername: string;
}

export interface DailyDigest {
  id: string;
  period: 'morning' | 'evening' | 'on_demand';
  generatedAt: string;
  items: DigestItem[];
}

export interface DigestPreferences {
  schedule: 'morning' | 'evening' | 'both' | 'disabled';
  includedTopics: string[];
  itemCount: number;
  preferredTime: string;
  prioritizedAccountIds: string[];
}

export interface AdPreferences {
  frequency: 'off' | 'minimal' | 'moderate';
  allowedCategories: string[];
  hiddenAdIds: string[];
  reportedAdIds: string[];
}

export interface TrendingTopic {
  id: string;
  topic: string;
  category: string;
  postVolume: number;
  region: string;
  explanation: string;
  isDemoData: boolean;
  groupedAliases?: string[];
}

export interface AdminAuditLog {
  id: string;
  adminUsername: string;
  action: string;
  targetSummary: string;
  createdAt: string;
}

export interface ApiUsageLog {
  id: string;
  endpoint: string;
  requestedPosts: number;
  returnedPosts: number;
  estimatedCostUsd: number;
  status: 'blocked_budget' | 'blocked_disabled' | 'mocked' | 'success' | 'error';
  message: string;
  createdAt: string;
}

export interface ApiBudgetStatus {
  integrationEnabled: boolean;
  demoModeEnabled: boolean;
  maxPostsPerRequest: number;
  dailyRequestLimit: number;
  requestsUsedToday: number;
  dailyBudgetUsd: number;
  estimatedSpendTodayUsd: number;
  lastError?: string;
  logs: ApiUsageLog[];
}

export interface CreatorAnalyticsData {
  range: '7d' | '30d' | '90d' | 'custom';
  isSeededDemo: boolean;
  impressions: number;
  uniqueReach: number;
  likes: number;
  replies: number;
  reposts: number;
  bookmarks: number;
  profileVisits: number;
  followerGrowth: number;
  engagementRatePct: number;
  organicReachPct: number;
  promotedReachPct: number;
  dailySeries: { label: string; impressions: number; engagements: number }[];
  audienceInterests: { label: string; sharePct: number }[];
}
