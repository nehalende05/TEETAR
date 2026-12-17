import { router } from 'expo-router';
import { LockOpen, Plus, ShieldAlert } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  NeumorphicButton,
  NeumorphicIconButton,
  NeumorphicSearchInput,
  NeumorphicTab,
} from '@/components/neumorphic';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { InboxCategory } from '@/types';
import { formatRelativeTime } from '@/utils/formatters';

const INBOX_TABS: { key: InboxCategory; label: string }[] = [
  { key: 'primary', label: 'Primary' },
  { key: 'requests', label: 'Requests' },
  { key: 'groups', label: 'Groups' },
  { key: 'spam', label: 'Spam' },
  { key: 'archived', label: 'Archived' },
];

export default function MessagesInboxScreen() {
  const { colors, getShadows } = useTheme();
  const insets = useSafeAreaInsets();
  const trackStyle = getShadows(2).trackContainer;
  const currentUserId = useTeetarStore((s) => s.auth.currentUserId);
  const profilesById = useTeetarStore((s) => s.profilesById);
  const conversations = useTeetarStore((s) => s.conversations);
  const messages = useTeetarStore((s) => s.messages);
  const blockedIds = useTeetarStore((s) => s.blockedIds);
  const startConversationWith = useTeetarStore((s) => s.startConversationWith);

  const [activeTab, setActiveTab] = useState<InboxCategory>('primary');
  const [search, setSearch] = useState('');
  const [newChatOpen, setNewChatOpen] = useState(false);

  const filteredConversations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return conversations
      .filter((c) => c.category === activeTab)
      .filter((c) => {
        if (!q) return true;
        const otherNames = c.participantIds
          .filter((id) => id !== currentUserId)
          .map((id) => profilesById[id]?.displayName.toLowerCase() ?? '')
          .join(' ');
        const lastMsg = messages
          .filter((m) => m.conversationId === c.id)
          .slice(-1)[0]?.text.toLowerCase();
        return (
          (c.title?.toLowerCase().includes(q) ?? false) ||
          otherNames.includes(q) ||
          (lastMsg?.includes(q) ?? false)
        );
      })
      .sort(
        (a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
      );
  }, [conversations, activeTab, search, currentUserId, profilesById, messages]);

  const availableContacts = useMemo(
    () =>
      Object.values(profilesById).filter(
        (p) => p.id !== currentUserId && !blockedIds.includes(p.id) && p.source !== 'live_x'
      ),
    [profilesById, currentUserId, blockedIds]
  );

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + spacing.xs,
            borderBottomColor: colors.borderSubtle,
            backgroundColor: colors.background,
          },
        ]}
      >
        <View style={styles.topRow}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Messages</Text>
          <NeumorphicIconButton
            size="md"
            elevation={2}
            icon={({ color }) => <Plus size={20} color={color} />}
            accessibilityLabel="Start new conversation"
            onPress={() => setNewChatOpen(true)}
          />
        </View>

        <NeumorphicSearchInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search conversations"
          size="sm"
        />

        <View style={[styles.segmentedTrackWrap, trackStyle]}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabsRow}
          >
            {INBOX_TABS.map((t) => (
              <NeumorphicTab
                key={t.key}
                size="sm"
                label={t.label}
                selected={activeTab === t.key}
                onPress={() => setActiveTab(t.key)}
              />
            ))}
          </ScrollView>
        </View>

        <View style={[styles.noticeStrip, { backgroundColor: colors.backgroundSecondary }]}>
          <LockOpen size={13} color={colors.textMuted} />
          <Text style={[styles.noticeText, { color: colors.textSecondary }]}>
            Teetar-native messaging (Supabase Realtime ready; E2EE not yet implemented).
          </Text>
        </View>
      </View>

      <FlatList
        data={filteredConversations}
        keyExtractor={(c) => c.id}
        renderItem={({ item }) => {
          const otherIds = item.participantIds.filter((id) => id !== currentUserId);
          const primaryOther = profilesById[otherIds[0] ?? ''];
          const title = item.title ?? primaryOther?.displayName ?? 'Conversation';
          const convMessages = messages.filter((m) => m.conversationId === item.id);
          const lastMsg = convMessages[convMessages.length - 1];

          return (
            <Pressable
              onPress={() => router.push(`/messages/${item.id}`)}
              style={[styles.row, { borderBottomColor: colors.borderSubtle }]}
            >
              <Avatar uri={primaryOther?.avatarUrl} name={title} size={46} />
              <View style={styles.rowBody}>
                <View style={styles.rowTop}>
                  <Text numberOfLines={1} style={[styles.convTitle, { color: colors.textPrimary }]}>
                    {title}
                  </Text>
                  <Text style={[styles.time, { color: colors.textMuted }]}>
                    {formatRelativeTime(item.lastMessageAt)}
                  </Text>
                </View>
                <View style={styles.rowBottom}>
                  {lastMsg?.isSuspicious ? (
                    <ShieldAlert size={13} color={colors.warning} style={{ marginRight: 4 }} />
                  ) : null}
                  <Text
                    numberOfLines={1}
                    style={[styles.preview, { color: colors.textSecondary }]}
                  >
                    {lastMsg?.text ?? 'No messages yet'}
                  </Text>
                  {item.unreadCount > 0 ? (
                    <View style={[styles.unreadDot, { backgroundColor: colors.accent }]} />
                  ) : null}
                </View>
              </View>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            title={`No ${activeTab} conversations`}
            description="Start a new native message or check your DM permission settings in Safety Centre."
          />
        }
      />

      {/* New Message Picker Modal */}
      <Modal
        visible={newChatOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setNewChatOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.background, borderColor: colors.border, paddingBottom: insets.bottom + spacing.md },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                New Teetar Message
              </Text>
              <NeumorphicButton label="Close" size="sm" onPress={() => setNewChatOpen(false)} />
            </View>
            <FlatList
              data={availableContacts.slice(0, 15)}
              keyExtractor={(p) => p.id}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => {
                    const conv = startConversationWith(item.id);
                    setNewChatOpen(false);
                    router.push(`/messages/${conv.id}`);
                  }}
                  style={[styles.contactRow, { borderBottomColor: colors.borderSubtle }]}
                >
                  <Avatar uri={item.avatarUrl} name={item.displayName} size={38} />
                  <View>
                    <Text style={[styles.convTitle, { color: colors.textPrimary }]}>
                      {item.displayName}
                    </Text>
                    <Text style={[styles.time, { color: colors.textSecondary }]}>
                      @{item.username}
                    </Text>
                  </View>
                </Pressable>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: typography.size.xl,
    fontWeight: typography.weight.bold,
  },
  segmentedTrackWrap: {
    borderRadius: radii.pill,
    padding: 3,
    overflow: 'hidden',
  },
  tabsRow: {
    gap: spacing.xs + 2,
  },
  noticeStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: radii.sm,
  },
  noticeText: {
    fontSize: 11,
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.base,
    gap: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowBody: {
    flex: 1,
    gap: 3,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  convTitle: {
    fontSize: typography.size.base,
    fontWeight: typography.weight.bold,
    flex: 1,
  },
  time: {
    fontSize: typography.size.xs,
  },
  rowBottom: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  preview: {
    fontSize: typography.size.sm,
    flex: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: spacing.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    maxHeight: '78%',
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    borderTopWidth: 1,
    padding: spacing.base,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  modalTitle: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
