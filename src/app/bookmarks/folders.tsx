import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { NeumorphicButton } from '@/components/neumorphic';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function BookmarkFoldersScreen() {
  const { colors, getShadows } = useTheme();
  const inputTrack = getShadows(2).trackContainer;
  const bookmarkFolders = useTeetarStore((s) => s.bookmarkFolders);
  const bookmarkFolderMap = useTeetarStore((s) => s.bookmarkFolderMap);
  const createBookmarkFolder = useTeetarStore((s) => s.createBookmarkFolder);

  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');

  const handleCreate = () => {
    if (!name.trim()) return;
    createBookmarkFolder(name, desc);
    setName('');
    setDesc('');
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Bookmark Folders" subtitle="Organise saved posts cleanly" />
      <ScrollView contentContainerStyle={styles.body}>
        <View style={[styles.card, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>New folder</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Folder name"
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
            placeholder="Optional description"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              inputTrack,
              { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
            ]}
          />
          <NeumorphicButton
            label="Create folder"
            variant="primary"
            size="sm"
            disabled={!name.trim()}
            onPress={handleCreate}
          />
        </View>

        {bookmarkFolders.map((f) => {
          const count = Object.values(bookmarkFolderMap).filter((fid) => fid === f.id).length;
          return (
            <View
              key={f.id}
              style={[styles.folderRow, { borderBottomColor: colors.borderSubtle }]}
            >
              <Text style={[styles.folderName, { color: colors.textPrimary }]}>{f.name}</Text>
              {f.description ? (
                <Text style={[styles.folderDesc, { color: colors.textSecondary }]}>
                  {f.description}
                </Text>
              ) : null}
              <Text style={[styles.folderMeta, { color: colors.textMuted }]}>{count} posts</Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { padding: spacing.base, gap: spacing.md },
  card: { padding: spacing.base, borderRadius: radii.lg, borderWidth: 1, gap: spacing.sm },
  sectionTitle: { fontSize: typography.size.md, fontWeight: typography.weight.bold },
  input: {
    minHeight: 44,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: typography.size.base,
  },
  folderRow: { paddingVertical: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, gap: 3 },
  folderName: { fontSize: typography.size.base, fontWeight: typography.weight.bold },
  folderDesc: { fontSize: typography.size.sm },
  folderMeta: { fontSize: typography.size.xs },
});
