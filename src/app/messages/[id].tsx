import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import {
  Archive,
  ImagePlus,
  MoreVertical,
  Reply,
  Send,
  ShieldAlert,
  Trash2,
} from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  NeumorphicButton,
  NeumorphicIconButton,
  NeumorphicToggle,
} from '@/components/neumorphic';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { subscribeToRealtimeMessages } from '@/services/supabaseDataService';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { DirectMessage } from '@/types';
import { formatRelativeTime } from '@/utils/formatters';

const REACTION_CHOICES = ['👍', '❤️', '😂', '✨'];

export default function ConversationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, getShadows } = useTheme();
  const insets = useSafeAreaInsets();
  const inputTrack = getShadows(2).trackContainer;

  const currentUserId = useTeetarStore((s) => s.auth.currentUserId);
  const profilesById = useTeetarStore((s) => s.profilesById);
  const conversations = useTeetarStore((s) => s.conversations);
  const messages = useTeetarStore((s) => s.messages);
  const sendMessage = useTeetarStore((s) => s.sendMessage);
  const editMessage = useTeetarStore((s) => s.editMessage);
  const deleteMessage = useTeetarStore((s) => s.deleteMessage);
  const toggleMessageReaction = useTeetarStore((s) => s.toggleMessageReaction);
  const updateConversationSettings = useTeetarStore((s) => s.updateConversationSettings);
  const toggleBlock = useTeetarStore((s) => s.toggleBlock);

  const conv = conversations.find((c) => c.id === id);
  const convMessages = useMemo(
    () => messages.filter((m) => m.conversationId === id),
    [messages, id]
  );

  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState<DirectMessage | null>(null);
  const [editingMsg, setEditingMsg] = useState<DirectMessage | null>(null);
  const [selectedMsg, setSelectedMsg] = useState<DirectMessage | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    return subscribeToRealtimeMessages(id, (incoming) => {
      useTeetarStore.setState((s) => {
        if (s.messages.some((m) => m.id === incoming.id)) return s;
        return { messages: [...s.messages, incoming] };
      });
    });
  }, [id]);

  if (!conv) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <ScreenHeader title="Conversation" />
        <EmptyState title="Conversation not found" description="It may have been removed." />
      </View>
    );
  }

  const otherIds = conv.participantIds.filter((uid) => uid !== currentUserId);
  const primaryOther = profilesById[otherIds[0] ?? ''];
  const headerTitle = conv.title ?? primaryOther?.displayName ?? 'Direct Message';
  const sharedMedia = convMessages.filter((m) => Boolean(m.attachmentUrl));

  const handleSend = () => {
    if (!text.trim()) return;
    if (editingMsg) {
      editMessage(editingMsg.id, text);
      setEditingMsg(null);
      setText('');
      return;
    }
    sendMessage({
      conversationId: conv.id,
      text,
      replyToMessageId: replyTo?.id,
    });
    setText('');
    setReplyTo(null);
  };

  const pickImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!res.canceled && res.assets[0]?.uri) {
      sendMessage({
        conversationId: conv.id,
        text: text.trim() || 'Shared an image',
        attachmentUrl: res.assets[0].uri,
      });
      setText('');
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScreenHeader
        title={headerTitle}
        subtitle={
          conv.isGroup
            ? `${conv.participantIds.length} members`
            : primaryOther
              ? `@${primaryOther.username}`
              : undefined
        }
        rightSlot={
          <NeumorphicIconButton
            size="sm"
            icon={({ color }) => <MoreVertical size={17} color={color} />}
            accessibilityLabel="Conversation settings"
            onPress={() => setSettingsOpen(true)}
          />
        }
      />

      {/* Transparent E2EE notice */}
      <View style={[styles.e2eeBanner, { backgroundColor: colors.backgroundSecondary }]}>
        <Text style={[styles.e2eeText, { color: colors.textSecondary }]}>
          Teetar-native chat · Messages are not end-to-end encrypted in this prototype.
        </Text>
      </View>

      <FlatList
        data={convMessages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={styles.msgList}
        renderItem={({ item }) => {
          const isMine = item.senderId === currentUserId;
          const sender = profilesById[item.senderId];
          const replySource = item.replyToMessageId
            ? convMessages.find((m) => m.id === item.replyToMessageId)
            : undefined;

          return (
            <Pressable
              onLongPress={() => setSelectedMsg(item)}
              onPress={() => setSelectedMsg(item)}
              style={[styles.msgRow, isMine ? styles.msgMine : styles.msgTheirs]}
            >
              {!isMine && conv.isGroup ? (
                <Text style={[styles.senderLabel, { color: colors.textMuted }]}>
                  {sender?.displayName ?? 'Member'}
                </Text>
              ) : null}

              <View
                style={[
                  styles.bubble,
                  {
                    backgroundColor: isMine ? colors.accent : colors.neuSurface,
                    borderColor: item.isSuspicious ? colors.warning : colors.borderSubtle,
                    borderWidth: item.isSuspicious ? 1.5 : StyleSheet.hairlineWidth,
                  },
                ]}
              >
                {replySource ? (
                  <View style={[styles.replyQuote, { borderLeftColor: isMine ? '#FFFFFF' : colors.accent }]}>
                    <Text
                      numberOfLines={1}
                      style={{ fontSize: 11, color: isMine ? '#E0F2FE' : colors.textSecondary }}
                    >
                      Replying to: {replySource.text}
                    </Text>
                  </View>
                ) : null}

                {item.isSuspicious ? (
                  <View style={styles.suspRow}>
                    <ShieldAlert size={14} color={colors.warning} />
                    <Text style={[styles.suspText, { color: colors.warning }]}>
                      Suspicious link / spam flag: {item.suspiciousReason}
                    </Text>
                  </View>
                ) : null}

                {item.attachmentUrl ? (
                  <Image
                    source={{ uri: item.attachmentUrl }}
                    contentFit="cover"
                    style={styles.msgImage}
                  />
                ) : null}

                <Text
                  style={[
                    styles.msgText,
                    {
                      color: isMine ? colors.accentText : colors.textPrimary,
                      fontStyle: item.deletedAt ? 'italic' : 'normal',
                    },
                  ]}
                >
                  {item.text}
                </Text>

                <Text
                  style={[
                    styles.msgMeta,
                    { color: isMine ? 'rgba(255,255,255,0.78)' : colors.textMuted },
                  ]}
                >
                  {formatRelativeTime(item.createdAt)}
                  {item.editedAt ? ' · edited' : ''}
                </Text>
              </View>

              {item.reactions.length > 0 ? (
                <View style={styles.reactionsRow}>
                  {item.reactions.map((r) => (
                    <Pressable
                      key={r.emoji}
                      onPress={() => toggleMessageReaction(item.id, r.emoji)}
                      style={[
                        styles.reactionChip,
                        { backgroundColor: colors.backgroundSecondary, borderColor: colors.border },
                      ]}
                    >
                      <Text style={{ fontSize: 12 }}>
                        {r.emoji} {r.userIds.length}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}
            </Pressable>
          );
        }}
      />

      {/* Reply / Edit Banner */}
      {replyTo || editingMsg ? (
        <View style={[styles.contextStrip, { backgroundColor: colors.backgroundSecondary }]}>
          <Text numberOfLines={1} style={[styles.contextStripText, { color: colors.textSecondary }]}>
            {editingMsg ? `Editing: ${editingMsg.text}` : `Replying to: ${replyTo?.text}`}
          </Text>
          <Pressable
            onPress={() => {
              setReplyTo(null);
              setEditingMsg(null);
              setText('');
            }}
          >
            <Text style={{ color: colors.accent, fontWeight: '700', fontSize: 12 }}>Cancel</Text>
          </Pressable>
        </View>
      ) : null}

      {/* Composer */}
      <View
        style={[
          styles.composer,
          {
            borderTopColor: colors.borderSubtle,
            paddingBottom: Math.max(spacing.sm, insets.bottom),
          },
        ]}
      >
        <NeumorphicIconButton
          size="md"
          icon={({ color }) => <ImagePlus size={18} color={color} />}
          accessibilityLabel="Attach image"
          onPress={pickImage}
        />
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Message…"
          placeholderTextColor={colors.textMuted}
          multiline
          style={[
            styles.input,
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
          disabled={!text.trim()}
          icon={({ color }) => <Send size={18} color={color} />}
          accessibilityLabel="Send message"
          onPress={handleSend}
        />
      </View>

      {/* Message Actions Modal */}
      <Modal
        visible={Boolean(selectedMsg)}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedMsg(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setSelectedMsg(null)}>
          <Pressable
            onPress={() => {}}
            style={[styles.actionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <View style={styles.reactPicker}>
              {REACTION_CHOICES.map((emoji) => (
                <Pressable
                  key={emoji}
                  onPress={() => {
                    if (selectedMsg) toggleMessageReaction(selectedMsg.id, emoji);
                    setSelectedMsg(null);
                  }}
                  style={styles.reactBtn}
                >
                  <Text style={{ fontSize: 22 }}>{emoji}</Text>
                </Pressable>
              ))}
            </View>
            <NeumorphicButton
              label="Reply to message"
              size="sm"
              fullWidth
              icon={({ color, size }) => <Reply size={size} color={color} />}
              onPress={() => {
                if (selectedMsg) setReplyTo(selectedMsg);
                setSelectedMsg(null);
              }}
            />
            {selectedMsg?.senderId === currentUserId && !selectedMsg.deletedAt ? (
              <>
                <NeumorphicButton
                  label="Edit message"
                  size="sm"
                  fullWidth
                  onPress={() => {
                    if (selectedMsg) {
                      setEditingMsg(selectedMsg);
                      setText(selectedMsg.text);
                    }
                    setSelectedMsg(null);
                  }}
                />
                <NeumorphicButton
                  label="Delete message"
                  size="sm"
                  variant="danger"
                  fullWidth
                  icon={({ color, size }) => <Trash2 size={size} color={color} />}
                  onPress={() => {
                    if (selectedMsg) deleteMessage(selectedMsg.id);
                    setSelectedMsg(null);
                  }}
                />
              </>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Conversation Settings Modal */}
      <Modal
        visible={settingsOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setSettingsOpen(false)}
      >
        <View style={styles.sheetOverlay}>
          <Pressable style={{ flex: 1 }} onPress={() => setSettingsOpen(false)} />
          <View
            style={[
              styles.sheetCard,
              { backgroundColor: colors.background, borderColor: colors.border, paddingBottom: insets.bottom + spacing.md },
            ]}
          >
            <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>
              Conversation Settings
            </Text>
            <NeumorphicToggle
              label="Mute conversation"
              value={conv.isMuted}
              onValueChange={(v) => updateConversationSettings(conv.id, { isMuted: v })}
            />
            <NeumorphicToggle
              label="Read receipts"
              value={conv.readReceiptsEnabled}
              onValueChange={(v) => updateConversationSettings(conv.id, { readReceiptsEnabled: v })}
            />
            <NeumorphicToggle
              label="Typing indicators"
              value={conv.typingIndicatorsEnabled}
              onValueChange={(v) =>
                updateConversationSettings(conv.id, { typingIndicatorsEnabled: v })
              }
            />
            <NeumorphicButton
              label={`Shared media gallery (${sharedMedia.length})`}
              size="sm"
              fullWidth
              onPress={() => {
                setSettingsOpen(false);
                setGalleryOpen(true);
              }}
            />
            <NeumorphicButton
              label={conv.category === 'archived' ? 'Move to Primary' : 'Archive conversation'}
              size="sm"
              fullWidth
              icon={({ color, size }) => <Archive size={size} color={color} />}
              onPress={() => {
                updateConversationSettings(conv.id, {
                  category: conv.category === 'archived' ? 'primary' : 'archived',
                });
                setSettingsOpen(false);
              }}
            />
            {primaryOther ? (
              <>
                <NeumorphicButton
                  label={`Block @${primaryOther.username}`}
                  size="sm"
                  variant="danger"
                  fullWidth
                  onPress={() => {
                    toggleBlock(primaryOther.id);
                    setSettingsOpen(false);
                    router.back();
                  }}
                />
                <NeumorphicButton
                  label="Report conversation"
                  size="sm"
                  fullWidth
                  onPress={() => {
                    setSettingsOpen(false);
                    router.push(
                      `/reports/submit?targetType=message&targetId=${conv.id}&summary=${encodeURIComponent(
                        `Conversation with ${headerTitle}`
                      )}`
                    );
                  }}
                />
              </>
            ) : null}
          </View>
        </View>
      </Modal>

      {/* Shared Media Modal */}
      <Modal
        visible={galleryOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setGalleryOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setGalleryOpen(false)}>
          <View style={[styles.actionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>Shared Media</Text>
            {sharedMedia.length === 0 ? (
              <Text style={{ color: colors.textSecondary, fontSize: 13 }}>
                No images shared in this conversation yet.
              </Text>
            ) : (
              sharedMedia.map((m) => (
                <Image
                  key={m.id}
                  source={{ uri: m.attachmentUrl }}
                  contentFit="cover"
                  style={styles.galleryImg}
                />
              ))
            )}
            <NeumorphicButton label="Close" size="sm" onPress={() => setGalleryOpen(false)} />
          </View>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  e2eeBanner: {
    paddingHorizontal: spacing.base,
    paddingVertical: 6,
  },
  e2eeText: { fontSize: 11, textAlign: 'center' },
  msgList: { padding: spacing.base, gap: spacing.sm },
  msgRow: { maxWidth: '82%', gap: 3 },
  msgMine: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  msgTheirs: { alignSelf: 'flex-start', alignItems: 'flex-start' },
  senderLabel: { fontSize: 11, marginLeft: 4 },
  bubble: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 1,
    borderRadius: radii.lg,
    gap: 4,
  },
  replyQuote: {
    borderLeftWidth: 2,
    paddingLeft: 6,
    marginBottom: 2,
  },
  suspRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  suspText: { fontSize: 11, fontWeight: '600', flexShrink: 1 },
  msgImage: { width: 200, height: 140, borderRadius: radii.sm },
  msgText: { fontSize: typography.size.base, lineHeight: typography.lineHeight.base },
  msgMeta: { fontSize: 10, alignSelf: 'flex-end' },
  reactionsRow: { flexDirection: 'row', gap: 4 },
  reactionChip: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  contextStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingVertical: 6,
  },
  contextStripText: { fontSize: typography.size.xs, flex: 1, marginRight: spacing.sm },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.base,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  input: {
    flex: 1,
    minHeight: 42,
    maxHeight: 100,
    borderRadius: radii.lg,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    fontSize: typography.size.base,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  actionCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.base,
    gap: spacing.sm,
  },
  reactPicker: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingBottom: spacing.xs,
  },
  reactBtn: { padding: spacing.xs },
  sheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.48)',
    justifyContent: 'flex-end',
  },
  sheetCard: {
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    borderTopWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  sheetTitle: { fontSize: typography.size.lg, fontWeight: typography.weight.bold },
  galleryImg: { width: '100%', height: 150, borderRadius: radii.md },
});
