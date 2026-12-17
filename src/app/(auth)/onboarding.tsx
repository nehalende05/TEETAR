import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NeumorphicButton, NeumorphicChip } from '@/components/neumorphic';
import { Avatar } from '@/components/ui/Avatar';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ALL_INTERESTS } from '@/demo/seedProfiles';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { ThemeAppearance, useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { ContentFilterAction, InterestCategory } from '@/types';

export default function OnboardingScreen() {
  const { colors, getShadows } = useTheme();
  const insets = useSafeAreaInsets();
  const inputTrack = getShadows(2).trackContainer;
  const currentUserId = useTeetarStore((s) => s.auth.currentUserId);
  const profile = useTeetarStore((s) => s.profilesById[currentUserId]);
  const completeOnboarding = useTeetarStore((s) => s.completeOnboarding);

  const [displayName, setDisplayName] = useState(profile?.displayName ?? 'New Teetar User');
  const [username, setUsername] = useState(profile?.username ?? 'teetar_user');
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatarUrl ?? '');
  const [interests, setInterests] = useState<InterestCategory[]>(['Technology', 'Design']);
  const [languages, setLanguages] = useState<string[]>(['en']);
  const [politicsFilter, setPoliticsFilter] = useState<ContentFilterAction>('less');
  const [appearance, setAppearance] = useState<ThemeAppearance>('system');

  const pickAvatar = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!res.canceled && res.assets[0]?.uri) {
      setAvatarUrl(res.assets[0].uri);
    }
  };

  const toggleInterest = (item: InterestCategory) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const toggleLang = (code: string) => {
    setLanguages((prev) =>
      prev.includes(code)
        ? prev.length > 1
          ? prev.filter((l) => l !== code)
          : prev
        : [...prev, code]
    );
  };

  const finish = () => {
    completeOnboarding({
      displayName,
      username,
      avatarUrl,
      interests,
      languages,
      politicsFilter,
      appearance,
    });
    router.replace('/(tabs)');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader
        title="Personalise Teetar"
        subtitle="Your explicit choices shape your feed"
        showBack={false}
      />
      <ScrollView
        contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + spacing.xl }]}
      >
        {/* Profile setup */}
        <View style={styles.avatarRow}>
          <Avatar uri={avatarUrl} name={displayName} size={64} />
          <NeumorphicButton label="Choose profile photo" size="sm" onPress={pickAvatar} />
        </View>

        <Text style={[styles.label, { color: colors.textPrimary }]}>Display name & username</Text>
        <TextInput
          value={displayName}
          onChangeText={setDisplayName}
          placeholder="Display name"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            inputTrack,
            { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
          ]}
        />
        <TextInput
          value={username}
          onChangeText={setUsername}
          placeholder="Username"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          style={[
            styles.input,
            inputTrack,
            { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
          ]}
        />

        {/* Interests */}
        <Text style={[styles.label, { color: colors.textPrimary }]}>
          Choose interests ({interests.length} selected)
        </Text>
        <View style={styles.chipWrap}>
          {ALL_INTERESTS.map((item) => (
            <NeumorphicChip
              key={item}
              label={item}
              selected={interests.includes(item)}
              onPress={() => toggleInterest(item)}
            />
          ))}
        </View>

        {/* Languages */}
        <Text style={[styles.label, { color: colors.textPrimary }]}>Preferred languages</Text>
        <View style={styles.chipWrap}>
          {[
            ['en', 'English'],
            ['es', 'Spanish'],
            ['ko', 'Korean'],
          ].map(([code, title]) => (
            <NeumorphicChip
              key={code}
              label={title}
              selected={languages.includes(code)}
              onPress={() => toggleLang(code)}
            />
          ))}
        </View>

        {/* Initial political / controversial filter */}
        <Text style={[styles.label, { color: colors.textPrimary }]}>
          Political & controversial content
        </Text>
        <View style={styles.chipWrap}>
          {(
            [
              ['show', 'Show normally'],
              ['less', 'Show less'],
              ['blur', 'Blur with warning'],
              ['hide', 'Hide completely'],
            ] as const
          ).map(([action, label]) => (
            <NeumorphicChip
              key={action}
              label={label}
              selected={politicsFilter === action}
              onPress={() => setPoliticsFilter(action)}
            />
          ))}
        </View>

        {/* Appearance */}
        <Text style={[styles.label, { color: colors.textPrimary }]}>Appearance</Text>
        <View style={styles.chipWrap}>
          {(['system', 'light', 'dark'] as const).map((mode) => (
            <NeumorphicChip
              key={mode}
              label={mode.charAt(0).toUpperCase() + mode.slice(1)}
              selected={appearance === mode}
              onPress={() => setAppearance(mode)}
            />
          ))}
        </View>

        <View style={styles.footer}>
          <NeumorphicButton
            label="Finish setup (Following feed default)"
            variant="primary"
            elevation={3}
            fullWidth
            onPress={finish}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    padding: spacing.base,
    gap: spacing.md,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
  },
  label: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
    marginTop: spacing.xs,
  },
  input: {
    minHeight: 46,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.base,
    fontSize: typography.size.base,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  footer: {
    marginTop: spacing.md,
  },
});
