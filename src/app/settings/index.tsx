import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

const LINKS = [
  { title: 'Feed Settings & Algorithm Slider', route: '/feed-settings' },
  { title: 'Content Preferences (Categories & Blurs)', route: '/settings/content-preferences' },
  { title: 'Conversation Quality Mode', route: '/settings/conversation-quality' },
  { title: 'Safety Centre & Safety Mode', route: '/safety' },
  { title: 'Privacy Settings', route: '/settings/privacy' },
  { title: 'Notification Preferences & Quiet Hours', route: '/settings/notifications' },
  { title: 'Advertisement Preferences', route: '/settings/ads' },
  { title: 'Display, Accessibility & Neumorphism', route: '/settings/display' },
  { title: 'Account Security & Sessions', route: '/settings/security' },
  { title: 'Account & Demo Data Controls', route: '/settings/account' },
  { title: 'Verification Status & Application', route: '/verification/status' },
  { title: 'Reports & Appeals', route: '/reports' },
];

export default function SettingsHubScreen() {
  const { colors } = useTheme();
  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Settings & Privacy" subtitle="Complete user control" />
      <ScrollView contentContainerStyle={styles.body}>
        {LINKS.map((item) => (
          <Pressable
            key={item.route}
            onPress={() => router.push(item.route as never)}
            style={[styles.row, { borderBottomColor: colors.borderSubtle }]}
          >
            <Text style={[styles.rowText, { color: colors.textPrimary }]}>{item.title}</Text>
            <ChevronRight size={17} color={colors.textMuted} />
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { paddingHorizontal: spacing.base, paddingBottom: spacing.xl },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowText: { fontSize: typography.size.base, fontWeight: typography.weight.medium },
});
