import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { AlertTriangle, BarChart2, ImagePlus, Trash2, X } from 'lucide-react-native';
import React, { useState } from 'react';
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
import { Avatar } from '@/components/ui/Avatar';
import { ALL_INTERESTS } from '@/demo/seedProfiles';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { PostMedia } from '@/types';
import { detectHostileTone } from '@/utils/formatters';
import { postSchema } from '@/validators/schemas';

export default function ComposeScreen() {
  const { replyTo, quote, communityId: paramCommunityId } = useLocalSearchParams<{
    replyTo?: string;
    quote?: string;
    communityId?: string;
  }>();

  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const currentUserId = useTeetarStore((s) => s.auth.currentUserId);
  const profilesById = useTeetarStore((s) => s.profilesById);
  const posts = useTeetarStore((s) => s.posts);
  const communities = useTeetarStore((s) => s.communities);
  const joinedCommunityIds = useTeetarStore((s) => s.joinedCommunityIds);
  const conversationQuality = useTeetarStore((s) => s.conversationQuality);
  const createPost = useTeetarStore((s) => s.createPost);

  const me = profilesById[currentUserId];
  const replyParent = replyTo ? posts.find((p) => p.id === replyTo) : undefined;
  const quotedPost = quote ? posts.find((p) => p.id === quote) : undefined;

  const [text, setText] = useState('');
  const [media, setMedia] = useState<PostMedia[]>([]);
  const [showPoll, setShowPoll] = useState(false);
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedCommunityId, setSelectedCommunityId] = useState<string | undefined>(
    paramCommunityId
  );
  const [error, setError] = useState<string | null>(null);
  const [hostilityDismissed, setHostilityDismissed] = useState(false);

  const hostileDetected =
    conversationQuality.enabled &&
    conversationQuality.reconsiderationPrompts &&
    !hostilityDismissed &&
    detectHostileTone(text);

  const pickMedia = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      quality: 0.85,
    });
    if (!res.canceled && res.assets[0]) {
      const asset = res.assets[0];
      setMedia((prev) => [
        ...prev,
        {
          id: `media_${Date.now()}`,
          type: asset.type === 'video' ? 'video' : 'image',
          url: asset.uri,
          aspectRatio:
            asset.width && asset.height ? asset.width / asset.height : 1.5,
        },
      ]);
    }
  };

  const handlePublish = () => {
    const parsed = postSchema.safeParse({
      text,
      categoryTags: selectedTags,
      communityId: selectedCommunityId,
      replyToPostId: replyTo,
      quotedPostId: quote,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid post');
      return;
    }

    if (hostileDetected) {
      setError(
        'Conversation Quality reminder: review your wording above or tap "Keep wording anyway" to publish.'
      );
      return;
    }

    const res = createPost({
      text: parsed.data.text,
      media,
      pollOptions: showPoll ? pollOptions : undefined,
      categoryTags: selectedTags,
      communityId: selectedCommunityId,
      replyToPostId: replyTo,
      quotedPostId: quote,
    });

    if (!res.ok) {
      setError(res.error ?? 'Unable to publish post');
      return;
    }

    router.back();
  };

  const joinedCommunities = communities.filter((c) => joinedCommunityIds.includes(c.id));

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Top Bar */}
      <View
        style={[
          styles.topBar,
          {
            paddingTop: insets.top + spacing.xs,
            borderBottomColor: colors.borderSubtle,
          },
        ]}
      >
        <NeumorphicIconButton
          size="sm"
          elevation={1}
          icon={({ color }) => <X size={18} color={color} />}
          accessibilityLabel="Cancel compose"
          onPress={() => router.back()}
        />
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
          {replyParent ? 'Reply' : quotedPost ? 'Quote Post' : 'New Post'}
        </Text>
        <NeumorphicButton
          label="Post"
          variant="primary"
          size="sm"
          elevation={3}
          disabled={!text.trim()}
          onPress={handlePublish}
        />
      </View>

      <ScrollView
        contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + spacing.xl }]}
        keyboardShouldPersistTaps="handled"
      >
        {replyParent ? (
          <View
            style={[
              styles.refBox,
              { backgroundColor: colors.backgroundSecondary, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.refAuthor, { color: colors.textSecondary }]}>
              Replying to @{profilesById[replyParent.authorId]?.username ?? 'user'}
            </Text>
            <Text numberOfLines={2} style={[styles.refText, { color: colors.textPrimary }]}>
              {replyParent.text}
            </Text>
          </View>
        ) : null}

        <View style={styles.composeRow}>
          <Avatar uri={me?.avatarUrl} name={me?.displayName ?? 'User'} size={42} />
          <TextInput
            value={text}
            onChangeText={(v) => {
              setText(v);
              setError(null);
            }}
            placeholder={replyParent ? 'Write a constructive reply…' : 'What is on your mind?'}
            placeholderTextColor={colors.textMuted}
            multiline
            maxLength={500}
            autoFocus
            style={[styles.textInput, { color: colors.textPrimary }]}
          />
        </View>

        <Text style={[styles.charCount, { color: colors.textMuted }]}>
          {text.length}/500
        </Text>

        {/* Hostility Reconsideration Prompt */}
        {hostileDetected ? (
          <View
            style={[
              styles.warningBox,
              { backgroundColor: colors.warningSoft, borderColor: colors.warning },
            ]}
          >
            <AlertTriangle size={18} color={colors.warning} />
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={[styles.warnTitle, { color: colors.textPrimary }]}>
                Take a moment before posting?
              </Text>
              <Text style={[styles.warnBody, { color: colors.textSecondary }]}>
                Your message contains phrasing that may escalate into hostility. You are always free
                to edit or continue.
              </Text>
              <NeumorphicButton
                label="Keep wording anyway"
                size="sm"
                onPress={() => setHostilityDismissed(true)}
              />
            </View>
          </View>
        ) : null}

        {error ? <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text> : null}

        {/* Attached Media Preview */}
        {media.map((m) => (
          <View key={m.id} style={styles.mediaPreviewWrap}>
            <Image
              source={{ uri: m.url }}
              contentFit="cover"
              style={[styles.mediaPreview, { aspectRatio: m.aspectRatio ?? 1.5 }]}
            />
            <View style={styles.removeMediaBtn}>
              <NeumorphicIconButton
                size="sm"
                icon={({ color }) => <Trash2 size={15} color={color} />}
                accessibilityLabel="Remove attachment"
                onPress={() => setMedia((prev) => prev.filter((x) => x.id !== m.id))}
              />
            </View>
          </View>
        ))}

        {/* Poll Builder */}
        {showPoll ? (
          <View
            style={[
              styles.pollCard,
              { backgroundColor: colors.backgroundSecondary, borderColor: colors.border },
            ]}
          >
            <View style={styles.rowBetween}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Poll options</Text>
              <NeumorphicButton
                label="Remove"
                size="sm"
                onPress={() => setShowPoll(false)}
              />
            </View>
            {pollOptions.map((opt, idx) => (
              <TextInput
                key={idx}
                value={opt}
                onChangeText={(val) =>
                  setPollOptions((prev) => prev.map((o, i) => (i === idx ? val : o)))
                }
                placeholder={`Choice ${idx + 1}`}
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.pollInput,
                  { color: colors.textPrimary, backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              />
            ))}
            {pollOptions.length < 4 ? (
              <NeumorphicButton
                label="+ Add option"
                size="sm"
                onPress={() => setPollOptions((prev) => [...prev, ''])}
              />
            ) : null}
          </View>
        ) : null}

        {/* Quoted Post Preview */}
        {quotedPost ? (
          <View
            style={[
              styles.refBox,
              { backgroundColor: colors.backgroundSecondary, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.refAuthor, { color: colors.textSecondary }]}>
              Quoting @{profilesById[quotedPost.authorId]?.username}
            </Text>
            <Text numberOfLines={3} style={[styles.refText, { color: colors.textPrimary }]}>
              {quotedPost.text}
            </Text>
          </View>
        ) : null}

        {/* Media & Poll Toolbar */}
        <View style={styles.toolbar}>
          <NeumorphicButton
            label="Add Photo / Video"
            size="sm"
            icon={({ color, size }) => <ImagePlus size={size} color={color} />}
            onPress={pickMedia}
          />
          <NeumorphicButton
            label={showPoll ? 'Poll Added' : 'Add Poll'}
            size="sm"
            selected={showPoll}
            icon={({ color, size }) => <BarChart2 size={size} color={color} />}
            onPress={() => setShowPoll((s) => !s)}
          />
        </View>

        {/* Transparent Self-Tagging for Content Filters */}
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Topic & Filter Tags (optional)
        </Text>
        <View style={styles.chips}>
          {[...ALL_INTERESTS.slice(0, 6), 'politics', 'spoilers', 'crypto'].map((tag) => {
            const active = selectedTags.includes(tag);
            return (
              <NeumorphicChip
                key={tag}
                size="sm"
                label={tag}
                selected={active}
                onPress={() =>
                  setSelectedTags((prev) =>
                    active ? prev.filter((t) => t !== tag) : [...prev, tag]
                  )
                }
              />
            );
          })}
        </View>

        {/* Community destination */}
        {joinedCommunities.length > 0 ? (
          <>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Post to Community (optional)
            </Text>
            <View style={styles.chips}>
              <NeumorphicChip
                size="sm"
                label="Public timeline"
                selected={!selectedCommunityId}
                onPress={() => setSelectedCommunityId(undefined)}
              />
              {joinedCommunities.map((c) => (
                <NeumorphicChip
                  key={c.id}
                  size="sm"
                  label={c.name}
                  selected={selectedCommunityId === c.id}
                  onPress={() => setSelectedCommunityId(c.id)}
                />
              ))}
            </View>
          </>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
  },
  body: {
    padding: spacing.base,
    gap: spacing.md,
  },
  composeRow: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  textInput: {
    flex: 1,
    minHeight: 110,
    fontSize: typography.size.md,
    lineHeight: typography.lineHeight.md,
    textAlignVertical: 'top',
    paddingTop: 6,
  },
  charCount: {
    fontSize: typography.size.xs,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  refBox: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    gap: 3,
  },
  refAuthor: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.bold,
  },
  refText: {
    fontSize: typography.size.sm,
  },
  warningBox: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
  },
  warnTitle: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.bold,
  },
  warnBody: {
    fontSize: typography.size.xs,
    lineHeight: typography.lineHeight.xs,
  },
  errorText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },
  mediaPreviewWrap: {
    position: 'relative',
  },
  mediaPreview: {
    width: '100%',
    borderRadius: radii.md,
  },
  removeMediaBtn: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
  },
  pollCard: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    gap: spacing.sm,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pollInput: {
    minHeight: 42,
    borderRadius: radii.sm,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: typography.size.sm,
  },
  toolbar: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  sectionTitle: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.bold,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
