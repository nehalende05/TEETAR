import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NeumorphicButton } from '@/components/neumorphic';
import { Avatar } from '@/components/ui/Avatar';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { profileEditSchema } from '@/validators/schemas';

export default function EditProfileScreen() {
  const { colors, getShadows } = useTheme();
  const insets = useSafeAreaInsets();
  const inputTrack = getShadows(2).trackContainer;
  const uid = useTeetarStore((s) => s.auth.currentUserId);
  const profile = useTeetarStore((s) => s.profilesById[uid]);
  const updateCurrentProfile = useTeetarStore((s) => s.updateCurrentProfile);

  const [displayName, setDisplayName] = useState(profile?.displayName ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [location, setLocation] = useState(profile?.location ?? '');
  const [website, setWebsite] = useState(profile?.website ?? '');
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatarUrl ?? '');
  const [coverUrl, setCoverUrl] = useState(profile?.coverUrl ?? '');
  const [error, setError] = useState<string | null>(null);

  const pickImage = async (target: 'avatar' | 'cover') => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: target === 'avatar' ? [1, 1] : [16, 6],
      quality: 0.85,
    });
    if (!res.canceled && res.assets[0]?.uri) {
      if (target === 'avatar') setAvatarUrl(res.assets[0].uri);
      else setCoverUrl(res.assets[0].uri);
    }
  };

  const handleSave = () => {
    const parsed = profileEditSchema.safeParse({
      displayName,
      bio,
      location: location || undefined,
      website: website || undefined,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid profile details');
      return;
    }
    updateCurrentProfile({
      displayName: parsed.data.displayName,
      bio: parsed.data.bio,
      location: parsed.data.location,
      website: parsed.data.website,
      avatarUrl,
      coverUrl,
    });
    router.back();
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Edit profile"
        rightSlot={
          <NeumorphicButton label="Save" size="sm" variant="primary" onPress={handleSave} />
        }
      />
      <ScrollView
        contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + spacing.xl }]}
      >
        <View style={styles.photoRow}>
          <Avatar uri={avatarUrl} name={displayName || 'U'} size={64} />
          <View style={styles.photoBtns}>
            <NeumorphicButton label="Change photo" size="sm" onPress={() => pickImage('avatar')} />
            <NeumorphicButton label="Change cover" size="sm" onPress={() => pickImage('cover')} />
          </View>
        </View>

        <Text style={[styles.label, { color: colors.textPrimary }]}>Display name</Text>
        <TextInput
          value={displayName}
          onChangeText={setDisplayName}
          style={[
            styles.input,
            inputTrack,
            { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
          ]}
        />

        <Text style={[styles.label, { color: colors.textPrimary }]}>Bio</Text>
        <TextInput
          value={bio}
          onChangeText={setBio}
          multiline
          maxLength={240}
          style={[
            styles.textArea,
            inputTrack,
            { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
          ]}
        />

        <Text style={[styles.label, { color: colors.textPrimary }]}>Location</Text>
        <TextInput
          value={location}
          onChangeText={setLocation}
          placeholder="Optional city or region"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            inputTrack,
            { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
          ]}
        />

        <Text style={[styles.label, { color: colors.textPrimary }]}>Website</Text>
        <TextInput
          value={website}
          onChangeText={setWebsite}
          placeholder="https://example.org"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          style={[
            styles.input,
            inputTrack,
            { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
          ]}
        />

        {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { padding: spacing.base, gap: spacing.sm },
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.base, marginBottom: spacing.sm },
  photoBtns: { gap: spacing.sm },
  label: { fontSize: typography.size.sm, fontWeight: typography.weight.bold, marginTop: spacing.xs },
  input: {
    minHeight: 46,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: typography.size.base,
  },
  textArea: {
    minHeight: 90,
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
    fontSize: typography.size.base,
    textAlignVertical: 'top',
  },
  error: { fontSize: typography.size.xs, fontWeight: typography.weight.semibold },
});
