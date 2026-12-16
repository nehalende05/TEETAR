import React, { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { NeumorphicButton, NeumorphicChip, NeumorphicToggle } from '@/components/neumorphic';
import { PostCard } from '@/components/posts/PostCard';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function ListsScreen() {
  const { colors } = useTheme();
  const lists = useTeetarStore((s) => s.lists);
  const posts = useTeetarStore((s) => s.posts);
  const profilesById = useTeetarStore((s) => s.profilesById);
  const createList = useTeetarStore((s) => s.createList);

  const [selectedListId, setSelectedListId] = useState(lists[0]?.id ?? '');
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);

  const activeList = lists.find((l) => l.id === selectedListId) ?? lists[0];

  const listPosts = useMemo(() => {
    if (!activeList) return [];
    const memberSet = new Set(activeList.memberIds);
    return posts.filter((p) => memberSet.has(p.authorId) && !p.isSponsored).slice(0, 25);
  }, [activeList, posts]);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Lists" subtitle="Curated timelines from chosen accounts" />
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
                  { color: colors.textPrimary, backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              />
              <TextInput
                value={desc}
                onChangeText={setDesc}
                placeholder="Description"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.input,
                  { color: colors.textPrimary, backgroundColor: colors.surface, borderColor: colors.border },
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
});
