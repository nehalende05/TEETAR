import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FeedSettingsContent } from '@/components/feed/FeedSettingsSheet';
import { NeumorphicButton } from '@/components/neumorphic';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/spacing';

export default function FeedSettingsScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Feed Settings & Algorithm Slider"
        subtitle="Full control over your timeline mix"
        rightSlot={
          <NeumorphicButton label="Done" size="sm" variant="primary" onPress={() => router.back()} />
        }
      />
      <View style={[styles.body, { paddingBottom: insets.bottom }]}>
        <FeedSettingsContent onClose={() => router.back()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { flex: 1, paddingHorizontal: spacing.base, paddingTop: spacing.md },
});
