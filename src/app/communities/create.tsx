import { router } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NeumorphicButton, NeumorphicChip } from '@/components/neumorphic';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ALL_INTERESTS } from '@/demo/seedProfiles';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { CommunityPrivacy, InterestCategory } from '@/types';
import { communityCreateSchema } from '@/validators/schemas';

export default function CreateCommunityScreen() {
  const { colors, getShadows } = useTheme();
  const insets = useSafeAreaInsets();
  const inputTrack = getShadows(2).trackContainer;
  const createCommunity = useTeetarStore((s) => s.createCommunity);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<InterestCategory>('Technology');
  const [privacy, setPrivacy] = useState<CommunityPrivacy>('public');
  const [guidelinesText, setGuidelinesText] = useState(
    'Be constructive and kind.\nCite sources for factual claims.'
  );
  const [error, setError] = useState<string | null>(null);

  const handleCreate = () => {
    const parsed = communityCreateSchema.safeParse({
      name,
      description,
      category,
      privacy,
      guidelinesText,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid community details');
      return;
    }
    const created = createCommunity({
      name: parsed.data.name,
      description: parsed.data.description,
      category,
      privacy,
      guidelines: guidelinesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    router.replace(`/communities/${created.id}`);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Create Community" subtitle="Start an interest-driven space" />
      <ScrollView
        contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + spacing.xl }]}
      >
        <Text style={[styles.label, { color: colors.textPrimary }]}>Community name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="e.g. Local Makers & Repair Cafés"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            inputTrack,
            { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
          ]}
        />

        <Text style={[styles.label, { color: colors.textPrimary }]}>Description</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="What brings members together?"
          placeholderTextColor={colors.textMuted}
          multiline
          style={[
            styles.textArea,
            inputTrack,
            { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
          ]}
        />

        <Text style={[styles.label, { color: colors.textPrimary }]}>Category</Text>
        <View style={styles.chips}>
          {ALL_INTERESTS.map((cat) => (
            <NeumorphicChip
              key={cat}
              size="sm"
              label={cat}
              selected={category === cat}
              onPress={() => setCategory(cat)}
            />
          ))}
        </View>

        <Text style={[styles.label, { color: colors.textPrimary }]}>Visibility</Text>
        <View style={styles.chips}>
          {(['public', 'restricted', 'private'] as const).map((p) => (
            <NeumorphicChip
              key={p}
              size="sm"
              label={p.charAt(0).toUpperCase() + p.slice(1)}
              selected={privacy === p}
              onPress={() => setPrivacy(p)}
            />
          ))}
        </View>

        <Text style={[styles.label, { color: colors.textPrimary }]}>Guidelines (one per line)</Text>
        <TextInput
          value={guidelinesText}
          onChangeText={setGuidelinesText}
          multiline
          style={[
            styles.textArea,
            inputTrack,
            { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
          ]}
        />

        {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}

        <NeumorphicButton
          label="Create Community"
          variant="primary"
          elevation={3}
          fullWidth
          onPress={handleCreate}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { padding: spacing.base, gap: spacing.md },
  label: { fontSize: typography.size.sm, fontWeight: typography.weight.bold },
  input: {
    minHeight: 46,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: typography.size.base,
  },
  textArea: {
    minHeight: 88,
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
    fontSize: typography.size.base,
    textAlignVertical: 'top',
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  error: { fontSize: typography.size.xs, fontWeight: typography.weight.semibold },
});
