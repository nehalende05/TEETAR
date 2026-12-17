import { router, useLocalSearchParams } from 'expo-router';
import { AlertCircle, EyeOff, MessageSquareOff, Send, Settings } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  NeumorphicButton,
  NeumorphicChip,
  NeumorphicIconButton,
} from '@/components/neumorphic';
import { PostCard } from '@/components/posts/PostCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { ReplySortMode } from '@/types';
import { detectExternalUrl, detectHostileTone } from '@/utils/formatters';

const SORT_LABELS: { key: ReplySortMode; label: string }[] = [
  { key: 'quality', label: 'Conversation Quality' },
  { key: 'recent', label: 'Most recent' },
  { key: 'liked', label: 'Most liked' },
  { key: 'relevant', label: 'Relevant' },
  { key: 'followed', label: 'Followed' },
];

export default function PostDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, getShadows } = useTheme();
  const insets = useSafeAreaInsets();
  const inputTrack = getShadows(2).trackContainer;

  const posts = useTeetarStore((s) => s.posts);
  const profilesById = useTeetarStore((s) => s.profilesById);
  const followedIds = useTeetarStore((s) => s.followedIds);
  const blockedIds = useTeetarStore((s) => s.blockedIds);
  const mutedIds = useTeetarStore((s) => s.mutedIds);
  const conversationQuality = useTeetarStore((s) => s.conversationQuality);
  const createPost = useTeetarStore((s) => s.createPost);
  const markPostViewed = useTeetarStore((s) => s.markPostViewed);

  const post = posts.find((p) => p.id === id);
  const author = post ? profilesById[post.authorId] : undefined;

  const [replySort, setReplySort] = useState<ReplySortMode>(
    conversationQuality.defaultReplySort
  );
  const [replyText, setReplyText] = useState('');
  const [hiddenReplyIds, setHiddenReplyIds] = useState<string[]>([]);
  const [conversationMuted, setConversationMuted] = useState(false);
  const [readReminderAck, setReadReminderAck] = useState(false);
  const [hostileAck, setHostileAck] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  useEffect(() => {
    if (id) markPostViewed(id);
  }, [id, markPostViewed]);

  const replies = useMemo(() => {
    if (!post) return [];
    const followedSet = new Set(followedIds);
    const blockedSet = new Set(blockedIds);
    const mutedSet = new Set(mutedIds);
    const seenTexts = new Set<string>();

    const raw = posts.filter((p) => {
      if (p.replyToPostId !== post.id && p.rootPostId !== post.id) return false;
      if (p.id === post.id) return false;
      if (blockedSet.has(p.authorId) || mutedSet.has(p.authorId)) return false;
      if (hiddenReplyIds.includes(p.id)) return false;
      if (conversationQuality.enabled && conversationQuality.filterDuplicatesAndSpam) {
        if (p.isSpamSuspected) return false;
        const norm = p.text.trim().toLowerCase();
        if (seenTexts.has(norm)) return false;
        seenTexts.add(norm);
      }
      return true;
    });

    if (replySort === 'followed') {
      return raw.filter((r) => followedSet.has(r.authorId));
    }
    if (replySort === 'recent') {
      return [...raw].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
    if (replySort === 'liked') {
      return [...raw].sort((a, b) => b.likeCount - a.likeCount);
    }
    // 'quality' or 'relevant': constructive length, followed bonus, low hostility/spam
    return [...raw].sort((a, b) => {
      const score = (r: typeof a) =>
        (followedSet.has(r.authorId) ? 30 : 0) +
        Math.min(40, r.text.length / 4) +
        r.likeCount * 0.3 -
        (r.isHostileSuspected ? 45 : 0);
      return score(b) - score(a);
    });
  }, [
    post,
    posts,
    followedIds,
    blockedIds,
    mutedIds,
    hiddenReplyIds,
    conversationQuality,
    replySort,
  ]);

  if (!post || !author) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <ScreenHeader title="Post" />
        <EmptyState
          title="Post unavailable"
          description="This post may have been removed or belongs to a blocked account."
        />
      </View>
    );
  }

  const showReadBeforeShare =
    conversationQuality.enabled &&
    conversationQuality.readBeforeShareReminders &&
    post.containsExternalLink &&
    !readReminderAck;

  const showHostileReminder =
    conversationQuality.enabled &&
    conversationQuality.reconsiderationPrompts &&
    detectHostileTone(replyText) &&
    !hostileAck;

  const handleSendReply = () => {
    if (!replyText.trim()) return;
    if (showHostileReminder) {
      setFeedbackMsg('Please review your tone or tap "Send anyway" below.');
      return;
    }
    const res = createPost({
      text: replyText,
      replyToPostId: post.id,
      categoryTags: post.categoryTags,
    });
    if (!res.ok) {
      setFeedbackMsg(res.error ?? 'Reply blocked');
      return;
    }
    setReplyText('');
    setHostileAck(false);
    setFeedbackMsg(null);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScreenHeader
        title="Post & Thread"
        subtitle={
          conversationQuality.enabled
            ? `Conversation Quality ON · ${conversationQuality.slowModeCooldownSeconds}s cooldown`
            : 'Standard thread view'
        }
        rightSlot={
          <View style={styles.headerActions}>
            <NeumorphicIconButton
              size="sm"
              selected={conversationMuted}
              icon={({ color }) => <MessageSquareOff size={16} color={color} />}
              accessibilityLabel="Mute conversation"
              onPress={() => setConversationMuted((v) => !v)}
            />
            <NeumorphicIconButton
              size="sm"
              icon={({ color }) => <Settings size={16} color={color} />}
              accessibilityLabel="Conversation quality settings"
              onPress={() => router.push('/settings/conversation-quality')}
            />
          </View>
        }
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        <PostCard
          item={{
            post,
            author,
            isRecommended: false,
            isBlurredByFilter: false,
          }}
          hidePublicCounts={
            conversationQuality.enabled && conversationQuality.hidePublicEngagementCounts
          }
        />

        {/* Read-before-sharing reminder for external articles */}
        {showReadBeforeShare ? (
          <View
            style={[
              styles.noticeCard,
              { backgroundColor: colors.infoSoft, borderColor: colors.info },
            ]}
          >
            <AlertCircle size={18} color={colors.info} />
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={[styles.noticeTitle, { color: colors.textPrimary }]}>
                Read-before-sharing reminder
              </Text>
              <Text style={[styles.noticeBody, { color: colors.textSecondary }]}>
                This post links to an external article. Have you reviewed the source or Context Card
                before replying or reposting?
              </Text>
              <NeumorphicButton
                label="Dismiss reminder"
                size="sm"
                onPress={() => setReadReminderAck(true)}
              />
            </View>
          </View>
        ) : null}

        {/* Reply sorting bar */}
        <View style={[styles.sortBar, { borderBottomColor: colors.borderSubtle }]}>
          <Text style={[styles.sortHeading, { color: colors.textPrimary }]}>
            Replies ({replies.length})
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.sortChips}
          >
            {SORT_LABELS.map((item) => (
              <NeumorphicChip
                key={item.key}
                size="sm"
                label={item.label}
                selected={replySort === item.key}
                onPress={() => setReplySort(item.key)}
              />
            ))}
          </ScrollView>
        </View>

        {replies.length === 0 ? (
          <EmptyState
            title="No replies match this view"
            description="Be the first to contribute a thoughtful reply below."
          />
        ) : (
          replies.map((reply) => {
            const replyAuthor = profilesById[reply.authorId];
            if (!replyAuthor) return null;
            return (
              <View key={reply.id} style={styles.replyWrap}>
                <PostCard
                  item={{
                    post: reply,
                    author: replyAuthor,
                    isRecommended: false,
                    isBlurredByFilter: false,
                  }}
                  hidePublicCounts={
                    conversationQuality.enabled && conversationQuality.hidePublicEngagementCounts
                  }
                />
                <View style={styles.hideReplyBar}>
                  <NeumorphicButton
                    label="Hide disruptive reply"
                    size="sm"
                    icon={({ color, size }) => <EyeOff size={size} color={color} />}
                    onPress={() => setHiddenReplyIds((prev) => [...prev, reply.id])}
                  />
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Reply Composer Dock */}
      <View
        style={[
          styles.replyDock,
          {
            backgroundColor: colors.background,
            borderTopColor: colors.borderSubtle,
            paddingBottom: Math.max(spacing.sm, insets.bottom),
          },
        ]}
      >
        {showHostileReminder ? (
          <View style={[styles.hostileBanner, { backgroundColor: colors.warningSoft }]}>
            <Text style={[styles.hostileText, { color: colors.textPrimary }]}>
              Pause check: your reply sounds sharp. Want to rephrase before sending?
            </Text>
            <NeumorphicButton label="Send anyway" size="sm" onPress={() => setHostileAck(true)} />
          </View>
        ) : null}

        {detectExternalUrl(replyText) ? (
          <Text style={[styles.linkHint, { color: colors.info }]}>
            Tip: verify external links before sharing.
          </Text>
        ) : null}

        {feedbackMsg ? (
          <Text style={[styles.errorText, { color: colors.danger }]}>{feedbackMsg}</Text>
        ) : null}

        <View style={styles.replyInputRow}>
          <TextInput
            value={replyText}
            onChangeText={(v) => {
              setReplyText(v);
              setFeedbackMsg(null);
            }}
            placeholder={
              post.source === 'live_x'
                ? 'Teetar-native reply (not posted to X)'
                : 'Write a thoughtful reply…'
            }
            placeholderTextColor={colors.textMuted}
            multiline
            style={[
              styles.replyInput,
              inputTrack,
              {
                color: colors.textPrimary,
                backgroundColor: colors.neuTrackBg,
              },
            ]}
          />
          <NeumorphicIconButton
            size="md"
            elevation={3}
            disabled={!replyText.trim()}
            icon={({ color }) => <Send size={18} color={color} />}
            accessibilityLabel="Send reply"
            onPress={handleSendReply}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  headerActions: { flexDirection: 'row', gap: spacing.xs },
  scroll: { paddingBottom: spacing.xl },
  noticeCard: {
    flexDirection: 'row',
    gap: spacing.sm,
    margin: spacing.base,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
  },
  noticeTitle: { fontSize: typography.size.sm, fontWeight: typography.weight.bold },
  noticeBody: { fontSize: typography.size.xs, lineHeight: typography.lineHeight.xs },
  sortBar: {
    padding: spacing.base,
    gap: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  sortHeading: { fontSize: typography.size.md, fontWeight: typography.weight.bold },
  sortChips: { gap: spacing.sm },
  replyWrap: { position: 'relative' },
  hideReplyBar: {
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.sm,
    alignItems: 'flex-end',
  },
  replyDock: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.base,
    paddingTop: spacing.sm,
    gap: spacing.xs,
  },
  hostileBanner: {
    padding: spacing.sm,
    borderRadius: radii.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  hostileText: { fontSize: typography.size.xs, flex: 1 },
  linkHint: { fontSize: 11 },
  errorText: { fontSize: typography.size.xs, fontWeight: typography.weight.semibold },
  replyInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  replyInput: {
    flex: 1,
    minHeight: 42,
    maxHeight: 110,
    borderRadius: radii.lg,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    fontSize: typography.size.base,
  },
});
