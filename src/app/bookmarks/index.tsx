import { router } from 'expo-router';
import { FolderPlus } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NeumorphicChip, NeumorphicIconButton } from '@/components/neumorphic';
import { PostCard } from '@/components/posts/PostCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function BookmarksScreen() {
  const { colors } = useTheme();
  const posts = useTeetarStore((s) => s.posts);
  const profilesById = useTeetarStore((s) => s.profilesById);
  const bookmarkedPostIds = useTeetarStore((s) => s.bookmarkedPostIds);
  const bookmarkFolders = useTeetarStore((s) => s.bookmarkFolders);
  const bookmarkFolderMap = useTeetarStore((s) => s.bookmarkFolderMap);
  const assignBookmarkToFolder = useTeetarStore((s) => s.assignBookmarkToFolder);

  const [selectedFolder, setSelectedFolder] = useState<string>('all');

  const bookmarkedPosts = useMemo(() => {
    return posts.filter((p) => {
      if (!bookmarkedPostIds.includes(p.id)) return false;
      if (selectedFolder === 'all') return true;
      return bookmarkFolderMap[p.id] === selectedFolder;
    });
  }, [posts, bookmarkedPostIds, selectedFolder, bookmarkFolderMap]);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Bookmarks"
        subtitle={`${bookmarkedPostIds.length} saved`}
        rightSlot={
          <NeumorphicIconButton
            size="sm"
            elevation={2}
            icon={({ color }) => <FolderPlus size={17} color={color} />}
            accessibilityLabel="Manage bookmark folders"
            onPress={() => router.push('/bookmarks/folders')}
          />
        }
      />

      <View style={[styles.folderBar, { borderBottomColor: colors.borderSubtle }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          <NeumorphicChip
            size="sm"
            label="All saved"
            selected={selectedFolder === 'all'}
            onPress={() => setSelectedFolder('all')}
          />
          {bookmarkFolders.map((f) => (
            <NeumorphicChip
              key={f.id}
              size="sm"
              label={f.name}
              selected={selectedFolder === f.id}
              onPress={() => setSelectedFolder(f.id)}
            />
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={bookmarkedPosts}
        keyExtractor={(p) => p.id}
        renderItem={({ item }) => {
          const author = profilesById[item.authorId];
          if (!author) return null;
          const assignedFolderId = bookmarkFolderMap[item.id];
          return (
            <View>
              <PostCard
                item={{
                  post: item,
                  author,
                  isRecommended: false,
                  isBlurredByFilter: false,
                }}
              />
              {bookmarkFolders.length > 0 ? (
                <View style={[styles.assignBar, { borderBottomColor: colors.borderSubtle }]}>
                  <Text style={[styles.assignLabel, { color: colors.textMuted }]}>Folder:</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.assignChips}>
                    {bookmarkFolders.map((f) => (
                      <NeumorphicChip
                        key={f.id}
                        size="sm"
                        label={f.name}
                        selected={assignedFolderId === f.id}
                        onPress={() => assignBookmarkToFolder(item.id, f.id)}
                      />
                    ))}
                  </ScrollView>
                </View>
              ) : null}
            </View>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            title="No bookmarks here"
            description="Tap the bookmark icon on any post to save it for later."
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  folderBar: {
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  chips: {
    paddingHorizontal: spacing.base,
    gap: spacing.sm,
  },
  assignBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  assignLabel: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },
  assignChips: {
    gap: spacing.xs + 2,
  },
});
