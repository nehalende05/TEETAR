import { Users } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  NeumorphicButton,
  NeumorphicChip,
  NeumorphicIconButton,
  NeumorphicToggle,
} from '@/components/neumorphic';
import { PostCard } from '@/components/posts/PostCard';
import { Avatar } from '@/components/ui/Avatar';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function ListsScreen() {
  const { colors, getShadows } = useTheme();
  const insets = useSafeAreaInsets();
  const inputTrack = getShadows(2).trackContainer;
  const currentUserId = useTeetarStore((s) => s.auth.currentUserId);
  const lists = useTeetarStore((s) => s.lists);
  const posts = useTeetarStore((s) => s.posts);
  const profilesById = useTeetarStore((s) => s.profilesById);
  const createList = useTeetarStore((s) => s.createList);
  const toggleListMember = useTeetarStore((s) => s.toggleListMember);

  const [selectedListId, setSelectedListId] = useState(lists[0]?.id ?? '');
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [membersOpen, setMembersOpen] = useState(false);

  const activeList = lists.find((l) => l.id === selectedListId) ?? lists[0];

  const listPosts = useMemo(() => {
    if (!activeList) return [];
    const memberSet = new Set(activeList.memberIds);
    return posts.filter((p) => memberSet.has(p.authorId) && !p.isSponsored).slice(0, 25);
  }, [activeList, posts]);

  const candidates = useMemo(
    () =>
      Object.values(profilesById).filter(
        (p) => p.id !== currentUserId && p.source !== 'live_x' && !p.isSpamSuspected
      ),
    [profilesById, currentUserId]
  );

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Lists"
        subtitle="Curated timelines from chosen accounts"
        rightSlot={
          activeList ? (
            <NeumorphicIconButton
              size="sm"
              elevation={2}
              icon={({ color }) => <Users size={17} color={color} />}
              accessibilityLabel="Manage list members"
              onPress={() => setMembersOpen(true)}
            />
          ) : null
        }
      />
      <FlatList
        data={listPosts}
        keyExtractor={(p) => p.id}
        ListHeaderComponent={
          <View style={styles.headerBody}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {lists.map((l) => (
                <NeumorphicChip
                  key={l.id}
                  label={`${l.name} (${l.memberIds.length})`}
                  selected={l.id === activeList?.id}
                  onPress={() => setSelectedListId(l.id)}
                />
              ))}
            </ScrollView>

            <View style={[styles.card, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Create new list</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="List name"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.input,
                  inputTrack,
                  { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
                ]}
              />
              <TextInput
                value={desc}
                onChangeText={setDesc}
                placeholder="Description"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.input,
                  inputTrack,
                  { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
                ]}
              />
              <NeumorphicToggle label="Private list" value={isPrivate} onValueChange={setIsPrivate} />
              <NeumorphicButton
                label="Create list"
                variant="primary"
                size="sm"
                disabled={!name.trim()}
                onPress={() => {
                  createList(name, desc, isPrivate);
                  setName('');
                  setDesc('');
                }}
              />
            </View>
          </View>
        }
        renderItem={({ item }) => {
          const author = profilesById[item.authorId];
          if (!author) return null;
          return (
            <PostCard
              item={{
                post: item,
                author,
                isRecommended: false,
                isBlurredByFilter: false,
              }}
            />
          );
        }}
      />

      <Modal
        visible={membersOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setMembersOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                paddingBottom: insets.bottom + spacing.md,
              },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                Members · {activeList?.name}
              </Text>
              <NeumorphicButton label="Done" size="sm" onPress={() => setMembersOpen(false)} />
            </View>
            <FlatList
              data={candidates}
              keyExtractor={(p) => p.id}
              renderItem={({ item }) => {
                const isMember = activeList?.memberIds.includes(item.id) ?? false;
                return (
                  <Pressable
                    onPress={() => activeList && toggleListMember(activeList.id, item.id)}
                    style={[styles.memberRow, { borderBottomColor: colors.borderSubtle }]}
                  >
                    <Avatar uri={item.avatarUrl} name={item.displayName} size={36} />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.memberName, { color: colors.textPrimary }]}>
                        {item.displayName}
                      </Text>
                      <Text style={[styles.memberHandle, { color: colors.textSecondary }]}>
                        @{item.username}
                      </Text>
                    </View>
                    <NeumorphicChip
                      size="sm"
                      label={isMember ? 'In list' : 'Add'}
                      selected={isMember}
                      onPress={() => activeList && toggleListMember(activeList.id, item.id)}
                    />
                  </Pressable>
                );
              }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  headerBody: { padding: spacing.base, gap: spacing.md },
  chips: { gap: spacing.sm },
  card: { padding: spacing.base, borderRadius: radii.lg, borderWidth: 1, gap: spacing.sm },
  sectionTitle: { fontSize: typography.size.md, fontWeight: typography.weight.bold },
  input: {
    minHeight: 44,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: typography.size.base,
  },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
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
  modalTitle: { fontSize: typography.size.lg, fontWeight: typography.weight.bold, flex: 1 },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  memberName: { fontSize: typography.size.base, fontWeight: typography.weight.bold },
  memberHandle: { fontSize: typography.size.xs },
});
