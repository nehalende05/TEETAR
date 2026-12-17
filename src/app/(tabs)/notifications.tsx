import { router } from 'expo-router';
import {
  AtSign,
  Bell,
  CheckCheck,
  Mail,
  MessageCircle,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NeumorphicIconButton, NeumorphicTab } from '@/components/neumorphic';
import { EmptyState } from '@/components/ui/EmptyState';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { NotificationCategory, NotificationItem } from '@/types';
import { formatRelativeTime } from '@/utils/formatters';

const CATEGORIES: { key: NotificationCategory; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'mentions', label: 'Mentions' },
  { key: 'replies', label: 'Replies' },
  { key: 'messages', label: 'Messages' },
  { key: 'communities', label: 'Communities' },
  { key: 'security', label: 'Security' },
  { key: 'moderation', label: 'Moderation' },
];

export default function NotificationsScreen() {
  const { colors, getShadows } = useTheme();
  const insets = useSafeAreaInsets();
  const trackStyle = getShadows(2).trackContainer;
  const notifications = useTeetarStore((s) => s.notifications);
  const notificationPreferences = useTeetarStore((s) => s.notificationPreferences);
  const markNotificationRead = useTeetarStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useTeetarStore((s) => s.markAllNotificationsRead);

  const [category, setCategory] = useState<NotificationCategory>('all');

  const filtered = useMemo(() => {
    if (category === 'all') return notifications;
    return notifications.filter((n) => n.category === category);
  }, [notifications, category]);

  const iconFor = (cat: NotificationItem['category']) => {
    switch (cat) {
      case 'mentions':
        return <AtSign size={18} color={colors.accent} />;
      case 'replies':
        return <MessageCircle size={18} color={colors.info} />;
      case 'messages':
        return <Mail size={18} color={colors.accent} />;
      case 'communities':
        return <Users size={18} color={colors.success} />;
      case 'security':
        return <ShieldCheck size={18} color={colors.warning} />;
      case 'moderation':
        return <ShieldAlert size={18} color={colors.danger} />;
    }
  };

  const handleOpen = (item: NotificationItem) => {
    markNotificationRead(item.id);
    if (item.postId) router.push(`/post/${item.postId}`);
    else if (item.communityId) router.push(`/communities/${item.communityId}`);
    else if (item.reportId) router.push(`/reports/${item.reportId}`);
    else if (item.category === 'messages') router.push('/(tabs)/messages');
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + spacing.xs,
            borderBottomColor: colors.borderSubtle,
            backgroundColor: colors.background,
          },
        ]}
      >
        <View style={styles.topRow}>
          <View>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Notifications</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Promos off · {notificationPreferences.quietHoursEnabled ? 'Quiet hours ON' : 'In-app centre'}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <NeumorphicIconButton
              size="sm"
              elevation={1}
              icon={({ color }) => <CheckCheck size={17} color={color} />}
              accessibilityLabel="Mark all notifications read"
              onPress={markAllNotificationsRead}
            />
            <NeumorphicIconButton
              size="sm"
              elevation={2}
              icon={({ color }) => <Settings size={17} color={color} />}
              accessibilityLabel="Notification preferences"
              onPress={() => router.push('/settings/notifications')}
            />
          </View>
        </View>

        <View style={[styles.segmentedTrackWrap, trackStyle]}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabsRow}
          >
            {CATEGORIES.map((c) => (
              <NeumorphicTab
                key={c.key}
                size="sm"
                label={c.label}
                selected={category === c.key}
                onPress={() => setCategory(c.key)}
              />
            ))}
          </ScrollView>
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(n) => n.id}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => handleOpen(item)}
            style={[
              styles.row,
              {
                borderBottomColor: colors.borderSubtle,
                backgroundColor: item.isRead ? colors.background : colors.accentSoft,
              },
            ]}
          >
            <View style={styles.iconCol}>{iconFor(item.category)}</View>
            <View style={styles.bodyCol}>
              <View style={styles.rowHeader}>
                <Text style={[styles.itemTitle, { color: colors.textPrimary }]}>
                  {item.title}
                </Text>
                <Text style={[styles.time, { color: colors.textMuted }]}>
                  {formatRelativeTime(item.createdAt)}
                </Text>
              </View>
              <Text style={[styles.itemBody, { color: colors.textSecondary }]}>{item.body}</Text>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <EmptyState
            title="All caught up"
            description="No notifications in this category. Engagement-bait prompts stay off by default."
            icon={<Bell size={28} color={colors.textMuted} />}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: typography.size.xl,
    fontWeight: typography.weight.bold,
  },
  subtitle: {
    fontSize: typography.size.xs,
    marginTop: 1,
  },
  headerActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  segmentedTrackWrap: {
    borderRadius: radii.pill,
    padding: 3,
    overflow: 'hidden',
  },
  tabsRow: {
    gap: spacing.xs + 2,
  },
  row: {
    flexDirection: 'row',
    padding: spacing.base,
    gap: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  iconCol: {
    paddingTop: 2,
  },
  bodyCol: {
    flex: 1,
    gap: 3,
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  itemTitle: {
    fontSize: typography.size.base,
    fontWeight: typography.weight.semibold,
    flex: 1,
  },
  time: {
    fontSize: typography.size.xs,
  },
  itemBody: {
    fontSize: typography.size.sm,
    lineHeight: typography.lineHeight.sm,
  },
});
