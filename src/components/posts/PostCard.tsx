import { Image } from 'expo-image';
import { router } from 'expo-router';
import {
  Bookmark,
  EyeOff,
  Flag,
  Heart,
  HelpCircle,
  Info,
  MessageCircle,
  MoreHorizontal,
  Repeat2,
  Share2,
  ShieldAlert,
  ThumbsDown,
  ThumbsUp,
  VolumeX,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { Linking, Modal, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { FeedPostView } from '@/features/feed/feedEngine';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { formatCompactCount, formatRelativeTime } from '@/utils/formatters';
import { NeumorphicButton } from '../neumorphic/NeumorphicButton';
import { NeumorphicIconButton } from '../neumorphic/NeumorphicIconButton';
import { Avatar } from '../ui/Avatar';
import { VerificationBadge } from '../ui/VerificationBadge';
import { TeetarVideoPlayer } from './TeetarVideoPlayer';

interface PostCardProps {
  item: FeedPostView;
  hidePublicCounts?: boolean;
}

export function PostCard({ item, hidePublicCounts = false }: PostCardProps) {
  const { post, author, isRecommended, isBlurredByFilter, blurReason, recommendationMeta } = item;
  const { colors } = useTheme();

  const currentUserId = useTeetarStore((s) => s.auth.currentUserId);
  const likedIds = useTeetarStore((s) => s.likedPostIds);
  const repostedIds = useTeetarStore((s) => s.repostedPostIds);
  const bookmarkedIds = useTeetarStore((s) => s.bookmarkedPostIds);
  const contextCards = useTeetarStore((s) => s.contextCards);
  const posts = useTeetarStore((s) => s.posts);
  const profilesById = useTeetarStore((s) => s.profilesById);

  const toggleLike = useTeetarStore((s) => s.toggleLike);
  const toggleRepost = useTeetarStore((s) => s.toggleRepost);
  const toggleBookmark = useTeetarStore((s) => s.toggleBookmark);
  const votePoll = useTeetarStore((s) => s.votePoll);
  const toggleMuteAccount = useTeetarStore((s) => s.toggleMuteAccount);
  const toggleBlock = useTeetarStore((s) => s.toggleBlock);
  const hideTopic = useTeetarStore((s) => s.hideTopic);
  const recordTopicFeedback = useTeetarStore((s) => s.recordTopicFeedback);
  const hideAd = useTeetarStore((s) => s.hideAd);
  const reportAd = useTeetarStore((s) => s.reportAd);

  const [revealedBlur, setRevealedBlur] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [whyOpen, setWhyOpen] = useState(false);

  const isLiked = likedIds.includes(post.id);
  const isReposted = repostedIds.includes(post.id);
  const isBookmarked = bookmarkedIds.includes(post.id);
  const contextCard = post.contextCardId
    ? contextCards.find((c) => c.id === post.contextCardId)
    : undefined;
  const quotedPost = post.quotedPostId
    ? posts.find((p) => p.id === post.quotedPostId)
    : undefined;
  const quotedAuthor = quotedPost ? profilesById[quotedPost.authorId] : undefined;

  const isOwnPost = author.id === currentUserId;
  const isLiveX = post.source === 'live_x';

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${author.displayName} (@${author.username}): ${post.text}${
          post.externalUrl ? `\n${post.externalUrl}` : ''
        }`,
      });
    } catch {
      // User dismissed share sheet
    }
  };

  const primaryTopic = post.categoryTags[0] ?? post.hashtags[0];

  return (
    <Pressable
      onPress={() => router.push(`/post/${post.id}`)}
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          borderBottomColor: colors.borderSubtle,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`Post by ${author.displayName}: ${post.text}`}
    >
      {/* Sponsored / Source / Recommendation banner line */}
      {post.isSponsored ? (
        <View style={styles.metaBannerRow}>
          <Text style={[styles.metaBannerText, { color: colors.warning }]}>
            Sponsored (Demo Ad) · {post.adMetadata?.advertiserName}
          </Text>
        </View>
      ) : isLiveX ? (
        <View style={styles.metaBannerRow}>
          <Text style={[styles.metaBannerText, { color: colors.textMuted }]}>
            Retrieved from X · Attribution preserved
          </Text>
        </View>
      ) : isRecommended && recommendationMeta ? (
        <Pressable
          onPress={() => setWhyOpen(true)}
          style={styles.metaBannerRow}
          accessibilityRole="button"
          accessibilityLabel={`Why am I seeing this: ${recommendationMeta.reasonLabel}`}
        >
          <Info size={12} color={colors.textMuted} />
          <Text style={[styles.metaBannerText, { color: colors.textMuted }]}>
            {recommendationMeta.reasonLabel} · Tap for controls
          </Text>
        </Pressable>
      ) : null}

      <View style={styles.mainRow}>
        <Pressable
          onPress={() => router.push(`/profile/${author.id}`)}
          accessibilityRole="button"
          accessibilityLabel={`View ${author.displayName}'s profile`}
        >
          <Avatar uri={author.avatarUrl} name={author.displayName} size={40} />
        </Pressable>

        <View style={styles.body}>
          {/* Author header */}
          <View style={styles.authorRow}>
            <Pressable
              onPress={() => router.push(`/profile/${author.id}`)}
              style={styles.authorNameWrap}
            >
              <Text numberOfLines={1} style={[styles.displayName, { color: colors.textPrimary }]}>
                {author.displayName}
              </Text>
              <VerificationBadge
                type={author.verificationType}
                source={author.source}
                organizationAffiliation={author.organizationAffiliation}
                verificationNote={author.verificationNote}
              />
              <Text numberOfLines={1} style={[styles.handle, { color: colors.textSecondary }]}>
                @{author.username} · {formatRelativeTime(post.createdAt)}
              </Text>
            </Pressable>

            <NeumorphicIconButton
              size="sm"
              elevation={1}
              icon={({ color }) => <MoreHorizontal size={16} color={color} />}
              accessibilityLabel="Post options"
              onPress={() => setOptionsOpen(true)}
            />
          </View>

          {/* Post Content or Blur-With-Warning */}
          {isBlurredByFilter && !revealedBlur ? (
            <View
              style={[
                styles.blurBox,
                { backgroundColor: colors.backgroundSecondary, borderColor: colors.border },
              ]}
            >
              <ShieldAlert size={18} color={colors.warning} />
              <Text style={[styles.blurTitle, { color: colors.textPrimary }]}>
                {blurReason ?? 'Content blurred by your Content Preferences'}
              </Text>
              <NeumorphicButton
                label="Show post"
                size="sm"
                onPress={() => setRevealedBlur(true)}
              />
            </View>
          ) : (
            <>
              <Text style={[styles.postText, { color: colors.textPrimary }]}>{post.text}</Text>

              {/* Media */}
              {post.media.map((m) =>
                m.type === 'video' ? (
                  <TeetarVideoPlayer
                    key={m.id}
                    url={m.url}
                    thumbnailUrl={m.thumbnailUrl}
                    aspectRatio={m.aspectRatio}
                    altText={m.altText}
                  />
                ) : (
                  <Image
                    key={m.id}
                    source={{ uri: m.url }}
                    contentFit="cover"
                    transition={150}
                    accessibilityLabel={m.altText ?? 'Attached image'}
                    style={[
                      styles.mediaImage,
                      {
                        aspectRatio: m.aspectRatio ?? 1.6,
                        backgroundColor: colors.surfaceElevated,
                        borderColor: colors.borderSubtle,
                      },
                    ]}
                  />
                )
              )}

              {/* Poll */}
              {post.poll ? (
                <View
                  style={[
                    styles.pollBox,
                    { backgroundColor: colors.backgroundSecondary, borderColor: colors.borderSubtle },
                  ]}
                >
                  {post.poll.options.map((opt) => {
                    const voted = Boolean(post.poll?.userVotedOptionId);
                    const isMine = post.poll?.userVotedOptionId === opt.id;
                    const pct =
                      post.poll && post.poll.totalVotes > 0
                        ? Math.round((opt.votes / post.poll.totalVotes) * 100)
                        : 0;
                    return (
                      <Pressable
                        key={opt.id}
                        disabled={voted}
                        onPress={() => votePoll(post.id, opt.id)}
                        style={[
                          styles.pollOption,
                          {
                            borderColor: isMine ? colors.accent : colors.border,
                            backgroundColor: colors.surface,
                          },
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel={`Poll option: ${opt.label}`}
                      >
                        {voted ? (
                          <View
                            style={[
                              styles.pollFill,
                              {
                                width: `${pct}%`,
                                backgroundColor: isMine ? colors.accentSoft : colors.surfaceElevated,
                              },
                            ]}
                          />
                        ) : null}
                        <Text style={[styles.pollLabel, { color: colors.textPrimary }]}>
                          {opt.label} {isMine ? '✓' : ''}
                        </Text>
                        {voted ? (
                          <Text style={[styles.pollPct, { color: colors.textSecondary }]}>
                            {pct}%
                          </Text>
                        ) : null}
                      </Pressable>
                    );
                  })}
                  <Text style={[styles.pollMeta, { color: colors.textMuted }]}>
                    {post.poll.totalVotes} votes
                  </Text>
                </View>
              ) : null}

              {/* Quoted post */}
              {quotedPost && quotedAuthor ? (
                <Pressable
                  onPress={() => router.push(`/post/${quotedPost.id}`)}
                  style={[
                    styles.quoteBox,
                    { borderColor: colors.border, backgroundColor: colors.backgroundSecondary },
                  ]}
                >
                  <Text style={[styles.quoteHeader, { color: colors.textSecondary }]}>
                    {quotedAuthor.displayName} @{quotedAuthor.username}
                  </Text>
                  <Text numberOfLines={3} style={[styles.quoteText, { color: colors.textPrimary }]}>
                    {quotedPost.text}
                  </Text>
                </Pressable>
              ) : null}

              {/* Expandable Context Card pill */}
              {contextCard ? (
                <Pressable
                  onPress={() => router.push(`/context/${post.id}`)}
                  style={[
                    styles.contextCard,
                    {
                      backgroundColor: colors.infoSoft,
                      borderColor: colors.border,
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Open Context Card details"
                >
                  <View style={styles.contextTop}>
                    <Info size={14} color={colors.info} />
                    <Text style={[styles.contextBadge, { color: colors.info }]}>
                      Context Card · {contextCard.classification.replace(/_/g, ' ').toUpperCase()}
                    </Text>
                  </View>
                  <Text numberOfLines={3} style={[styles.contextSummary, { color: colors.textPrimary }]}>
                    {contextCard.summary}
                  </Text>
                  <Text style={[styles.contextLink, { color: colors.accent }]}>
                    View sources, rating & revision history →
                  </Text>
                </Pressable>
              ) : null}

              {/* External X attribution link */}
              {isLiveX && post.externalUrl ? (
                <Pressable
                  onPress={() => void Linking.openURL(post.externalUrl!)}
                  style={styles.externalLink}
                >
                  <Text style={[styles.externalLinkText, { color: colors.accent }]}>
                    View original post on X ↗
                  </Text>
                </Pressable>
              ) : null}
            </>
          )}

          {/* Action bar — Level 1 Neumorphic controls */}
          <View style={styles.actionsRow}>
            <NeumorphicIconButton
              size="sm"
              elevation={1}
              icon={({ color }) => <MessageCircle size={15} color={color} />}
              label={hidePublicCounts ? undefined : formatCompactCount(post.replyCount)}
              accessibilityLabel={`Reply (${post.replyCount})`}
              onPress={() =>
                isLiveX
                  ? setWhyOpen(true)
                  : router.push(`/compose?replyTo=${post.id}`)
              }
            />

            <NeumorphicIconButton
              size="sm"
              elevation={1}
              selected={isReposted}
              activeColor={colors.repost}
              icon={({ color }) => <Repeat2 size={16} color={color} />}
              label={hidePublicCounts ? undefined : formatCompactCount(post.repostCount)}
              accessibilityLabel={`Repost (${post.repostCount})`}
              onPress={() => {
                if (!isLiveX) toggleRepost(post.id);
              }}
            />

            <NeumorphicIconButton
              size="sm"
              elevation={1}
              selected={isLiked}
              activeColor={colors.like}
              icon={({ color }) => (
                <Heart size={15} color={color} fill={isLiked ? color : 'transparent'} />
              )}
              label={hidePublicCounts ? undefined : formatCompactCount(post.likeCount)}
              accessibilityLabel={`Like (${post.likeCount})`}
              onPress={() => {
                if (!isLiveX) toggleLike(post.id);
              }}
            />

            <NeumorphicIconButton
              size="sm"
              elevation={1}
              selected={isBookmarked}
              activeColor={colors.bookmark}
              icon={({ color }) => (
                <Bookmark size={15} color={color} fill={isBookmarked ? color : 'transparent'} />
              )}
              accessibilityLabel="Bookmark post"
              onPress={() => toggleBookmark(post.id)}
            />

            <NeumorphicIconButton
              size="sm"
              elevation={1}
              icon={({ color }) => <Share2 size={15} color={color} />}
              accessibilityLabel="Share post"
              onPress={handleShare}
            />
          </View>
        </View>
      </View>

      {/* Post Options Bottom Sheet Modal */}
      <Modal
        visible={optionsOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setOptionsOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setOptionsOpen(false)}>
          <Pressable
            onPress={() => {}}
            style={[styles.sheet, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />
            <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>Post Options</Text>

            {isRecommended || post.isSponsored ? (
              <SheetAction
                icon={<HelpCircle size={18} color={colors.accent} />}
                label={post.isSponsored ? 'Why am I seeing this ad?' : 'Why am I seeing this?'}
                onPress={() => {
                  setOptionsOpen(false);
                  setWhyOpen(true);
                }}
              />
            ) : null}

            {post.isSponsored ? (
              <>
                <SheetAction
                  icon={<EyeOff size={18} color={colors.textPrimary} />}
                  label="Hide this ad"
                  onPress={() => {
                    hideAd(post.id);
                    setOptionsOpen(false);
                  }}
                />
                <SheetAction
                  icon={<Flag size={18} color={colors.danger} />}
                  label="Report ad"
                  onPress={() => {
                    reportAd(post.id, 'User reported demo ad from timeline options');
                    setOptionsOpen(false);
                  }}
                />
              </>
            ) : (
              <>
                <SheetAction
                  icon={<Repeat2 size={18} color={colors.textPrimary} />}
                  label="Quote post"
                  onPress={() => {
                    setOptionsOpen(false);
                    router.push(`/compose?quote=${post.id}`);
                  }}
                />
                <SheetAction
                  icon={<Info size={18} color={colors.info} />}
                  label={contextCard ? 'Inspect Context Card' : 'Add Context Card note'}
                  onPress={() => {
                    setOptionsOpen(false);
                    router.push(
                      contextCard ? `/context/${post.id}` : `/context/submit?postId=${post.id}`
                    );
                  }}
                />
                {!isOwnPost ? (
                  <>
                    <SheetAction
                      icon={<VolumeX size={18} color={colors.textPrimary} />}
                      label={`Mute @${author.username}`}
                      onPress={() => {
                        toggleMuteAccount(author.id);
                        setOptionsOpen(false);
                      }}
                    />
                    <SheetAction
                      icon={<ShieldAlert size={18} color={colors.danger} />}
                      label={`Block @${author.username}`}
                      onPress={() => {
                        toggleBlock(author.id);
                        setOptionsOpen(false);
                      }}
                    />
                    <SheetAction
                      icon={<Flag size={18} color={colors.danger} />}
                      label="Report post"
                      onPress={() => {
                        setOptionsOpen(false);
                        router.push(
                          `/reports/submit?targetType=post&targetId=${post.id}&summary=${encodeURIComponent(
                            `@${author.username}: ${post.text.slice(0, 80)}`
                          )}`
                        );
                      }}
                    />
                  </>
                ) : null}
              </>
            )}

            <View style={{ marginTop: spacing.sm }}>
              <NeumorphicButton
                label="Close"
                fullWidth
                onPress={() => setOptionsOpen(false)}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* "Why am I seeing this?" Transparency Modal */}
      <Modal visible={whyOpen} transparent animationType="fade" onRequestClose={() => setWhyOpen(false)}>
        <Pressable style={styles.centerBackdrop} onPress={() => setWhyOpen(false)}>
          <Pressable
            onPress={() => {}}
            style={[styles.whyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>
              {post.isSponsored
                ? 'Why am I seeing this ad?'
                : isLiveX
                  ? 'External X Post Notice'
                  : 'Why am I seeing this post?'}
            </Text>

            <Text style={[styles.whyBody, { color: colors.textSecondary }]}>
              {post.isSponsored
                ? post.adMetadata?.whySeeing
                : isLiveX
                  ? 'This post was retrieved via an authorised X API request. Teetar does not write likes, replies, or reposts back to X automatically.'
                  : recommendationMeta?.reasonLabel ??
                    'Shown because it matches your active feed preferences.'}
            </Text>

            {primaryTopic && !post.isSponsored && !isLiveX ? (
              <View style={styles.whyActions}>
                <NeumorphicButton
                  label={`Show more ${primaryTopic}`}
                  size="sm"
                  icon={({ color, size }) => <ThumbsUp size={size} color={color} />}
                  onPress={() => {
                    recordTopicFeedback(primaryTopic, 1);
                    setWhyOpen(false);
                  }}
                />
                <NeumorphicButton
                  label={`Show less ${primaryTopic}`}
                  size="sm"
                  icon={({ color, size }) => <ThumbsDown size={size} color={color} />}
                  onPress={() => {
                    recordTopicFeedback(primaryTopic, -1);
                    setWhyOpen(false);
                  }}
                />
                <NeumorphicButton
                  label={`Hide topic: ${primaryTopic}`}
                  size="sm"
                  icon={({ color, size }) => <EyeOff size={size} color={color} />}
                  onPress={() => {
                    hideTopic(primaryTopic);
                    setWhyOpen(false);
                  }}
                />
                <NeumorphicButton
                  label="Manage feed preferences"
                  variant="primary"
                  size="sm"
                  onPress={() => {
                    setWhyOpen(false);
                    router.push('/feed-settings');
                  }}
                />
              </View>
            ) : (
              <NeumorphicButton
                label={post.isSponsored ? 'Manage ad preferences' : 'Close'}
                variant="primary"
                size="sm"
                onPress={() => {
                  setWhyOpen(false);
                  if (post.isSponsored) router.push('/settings/ads');
                }}
              />
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </Pressable>
  );
}

function SheetAction({
  icon,
  label,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} style={styles.sheetAction} accessibilityRole="button">
      {icon}
      <Text style={[styles.sheetActionText, { color: colors.textPrimary }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  metaBannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: spacing.xs + 2,
    paddingLeft: 48,
  },
  metaBannerText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.medium,
  },
  mainRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  body: {
    flex: 1,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  authorNameWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 3,
  },
  displayName: {
    fontSize: typography.size.base,
    fontWeight: typography.weight.bold,
  },
  handle: {
    fontSize: typography.size.sm,
    marginLeft: 2,
  },
  postText: {
    fontSize: typography.size.base,
    lineHeight: typography.lineHeight.base,
    marginTop: 3,
  },
  mediaImage: {
    width: '100%',
    borderRadius: radii.md,
    marginTop: spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
  },
  pollBox: {
    marginTop: spacing.sm,
    padding: spacing.sm,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.xs + 2,
  },
  pollOption: {
    minHeight: 38,
    borderRadius: radii.sm,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
    position: 'relative',
  },
  pollFill: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  pollLabel: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.medium,
    zIndex: 1,
  },
  pollPct: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.bold,
    zIndex: 1,
    fontVariant: ['tabular-nums'],
  },
  pollMeta: {
    fontSize: typography.size.xs,
    marginTop: 2,
  },
  quoteBox: {
    marginTop: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    gap: 3,
  },
  quoteHeader: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.bold,
  },
  quoteText: {
    fontSize: typography.size.sm,
    lineHeight: typography.lineHeight.sm,
  },
  contextCard: {
    marginTop: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    gap: 4,
  },
  contextTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  contextBadge: {
    fontSize: 11,
    fontWeight: typography.weight.bold,
    letterSpacing: 0.3,
  },
  contextSummary: {
    fontSize: typography.size.sm,
    lineHeight: typography.lineHeight.sm,
  },
  contextLink: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    marginTop: 2,
  },
  externalLink: {
    marginTop: spacing.xs,
  },
  externalLinkText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },
  blurBox: {
    marginTop: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  blurTitle: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    borderTopWidth: 1,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.xs,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: spacing.sm,
  },
  sheetTitle: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
    marginBottom: spacing.xs,
  },
  sheetAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 44,
  },
  sheetActionText: {
    fontSize: typography.size.base,
    fontWeight: typography.weight.medium,
  },
  centerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  whyCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  whyBody: {
    fontSize: typography.size.base,
    lineHeight: typography.lineHeight.base,
  },
  whyActions: {
    gap: spacing.sm,
  },
});
