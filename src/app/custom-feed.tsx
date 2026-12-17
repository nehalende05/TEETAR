import { router } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NeumorphicButton, NeumorphicChip, NeumorphicToggle } from '@/components/neumorphic';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ALL_INTERESTS } from '@/demo/seedProfiles';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { CustomFeedConfig } from '@/types';

export default function CustomFeedScreen() {
  const { colors, getShadows } = useTheme();
  const insets = useSafeAreaInsets();
  const inputTrack = getShadows(2).trackContainer;
  const feedPreferences = useTeetarStore((s) => s.feedPreferences);
  const profilesById = useTeetarStore((s) => s.profilesById);
  const followedIds = useTeetarStore((s) => s.followedIds);
  const saveCustomFeed = useTeetarStore((s) => s.saveCustomFeed);
  const updateFeedPreferences = useTeetarStore((s) => s.updateFeedPreferences);

  const activeConfig =
    feedPreferences.customFeeds.find((f) => f.id === feedPreferences.activeCustomFeedId) ??
    feedPreferences.customFeeds[0];

  const [name, setName] = useState(activeConfig?.name ?? 'My Custom Feed');
  const [topics, setTopics] = useState<string[]>(activeConfig?.topics ?? ['Design', 'Technology']);
  const [accountIds, setAccountIds] = useState<string[]>(activeConfig?.accountIds ?? []);
  const [languages, setLanguages] = useState<string[]>(activeConfig?.languages ?? ['en']);
  const [mediaTypes, setMediaTypes] = useState(
    activeConfig?.mediaTypes ?? { text: true, images: true, videos: true, polls: true }
  );
  const [chronological, setChronological] = useState(activeConfig?.chronological ?? true);

  const toggleItem = (list: string[], val: string, setter: (next: string[]) => void) => {
    setter(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  const handleSave = (asNew: boolean) => {
    const config: CustomFeedConfig = {
      id: asNew || !activeConfig ? `custom_${Date.now()}` : activeConfig.id,
      name: name.trim() || 'Custom Feed',
      accountIds,
      topics,
      languages,
      mediaTypes,
      chronological,
    };
    saveCustomFeed(config);
    updateFeedPreferences({ activeFeed: 'custom' });
    router.back();
  };

  const candidateAccounts = followedIds
    .map((id) => profilesById[id])
    .filter(Boolean)
    .slice(0, 12);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Custom Feed Builder" subtitle="Select exact topics, accounts & media" />
      <ScrollView
        contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + spacing.xl }]}
      >
        {feedPreferences.customFeeds.length > 1 ? (
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.textPrimary }]}>Saved Custom Feeds</Text>
            <View style={styles.chips}>
              {feedPreferences.customFeeds.map((f) => (
                <NeumorphicChip
                  key={f.id}
                  label={f.name}
                  selected={f.id === feedPreferences.activeCustomFeedId}
                  onPress={() => {
                    updateFeedPreferences({ activeCustomFeedId: f.id });
                    setName(f.name);
                    setTopics(f.topics);
                    setAccountIds(f.accountIds);
                    setLanguages(f.languages);
                    setMediaTypes(f.mediaTypes);
                    setChronological(f.chronological);
                  }}
                />
              ))}
            </View>
          </View>
        ) : null}

        <Text style={[styles.label, { color: colors.textPrimary }]}>Feed name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Custom feed title"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            inputTrack,
            { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
          ]}
        />

        <NeumorphicToggle
          label="Reverse-chronological sorting"
          value={chronological}
          onValueChange={setChronological}
        />

        <Text style={[styles.label, { color: colors.textPrimary }]}>
          Topics (leave empty for any)
        </Text>
        <View style={styles.chips}>
          {ALL_INTERESTS.map((topic) => (
            <NeumorphicChip
              key={topic}
              size="sm"
              label={topic}
              selected={topics.includes(topic)}
              onPress={() => toggleItem(topics, topic, setTopics)}
            />
          ))}
        </View>

        <Text style={[styles.label, { color: colors.textPrimary }]}>
          Specific Accounts (leave empty for all)
        </Text>
        <View style={styles.chips}>
          {candidateAccounts.map((p) => (
            <NeumorphicChip
              key={p.id}
              size="sm"
              label={`@${p.username}`}
              selected={accountIds.includes(p.id)}
              onPress={() => toggleItem(accountIds, p.id, setAccountIds)}
            />
          ))}
        </View>

        <Text style={[styles.label, { color: colors.textPrimary }]}>Media types</Text>
        <View style={styles.chips}>
          {(
            [
              ['text', 'Text'],
              ['images', 'Images'],
              ['videos', 'Videos'],
              ['polls', 'Polls'],
            ] as const
          ).map(([k, title]) => (
            <NeumorphicChip
              key={k}
              size="sm"
              label={title}
              selected={mediaTypes[k]}
              onPress={() => setMediaTypes({ ...mediaTypes, [k]: !mediaTypes[k] })}
            />
          ))}
        </View>

        <View style={styles.actions}>
          <NeumorphicButton
            label="Save & Activate Custom Feed"
            variant="primary"
            elevation={3}
            fullWidth
            onPress={() => handleSave(false)}
          />
          <NeumorphicButton
            label="Save as New Custom Feed"
            fullWidth
            onPress={() => handleSave(true)}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { padding: spacing.base, gap: spacing.md },
  section: { gap: spacing.sm },
  label: { fontSize: typography.size.md, fontWeight: typography.weight.bold, marginTop: spacing.xs },
  input: {
    minHeight: 46,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.base,
    fontSize: typography.size.base,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  actions: { gap: spacing.sm, marginTop: spacing.md },
});
