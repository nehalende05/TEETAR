import { Tabs } from 'expo-router';
import { Bell, Home, Mail, Search, Users } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function TabsLayout() {
  const { colors, getShadows } = useTheme();
  const insets = useSafeAreaInsets();
  const unreadNotifs = useTeetarStore(
    (s) => s.notifications.filter((n) => !n.isRead).length
  );
  const unreadMsgs = useTeetarStore((s) =>
    s.conversations.reduce((acc, c) => acc + c.unreadCount, 0)
  );

  const selectedShadow = getShadows(2).selectedContainer;

  const renderTabIcon = (
    focused: boolean,
    IconComponent: typeof Home,
    badgeCount?: number
  ) => (
    <View
      style={[
        styles.iconWrap,
        focused
          ? [{ backgroundColor: colors.neuSurfaceSelected }, selectedShadow]
          : null,
      ]}
    >
      <IconComponent
        size={21}
        color={focused ? colors.accent : colors.textSecondary}
        strokeWidth={focused ? 2.4 : 1.9}
      />
      {badgeCount && badgeCount > 0 ? (
        <View style={[styles.badge, { backgroundColor: colors.accent }]}>
          <Text style={styles.badgeText}>{badgeCount > 9 ? '9+' : badgeCount}</Text>
        </View>
      ) : null}
    </View>
  );

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: typography.weight.semibold,
          marginBottom: 2,
        },
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.borderSubtle,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: 60 + insets.bottom,
          paddingTop: spacing.xs,
          paddingBottom: Math.max(spacing.xs, insets.bottom),
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused }) => renderTabIcon(focused, Home),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarIcon: ({ focused }) => renderTabIcon(focused, Search),
        }}
      />
      <Tabs.Screen
        name="communities"
        options={{
          title: 'Communities',
          tabBarIcon: ({ focused }) => renderTabIcon(focused, Users),
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          title: 'Alerts',
          tabBarIcon: ({ focused }) => renderTabIcon(focused, Bell, unreadNotifs),
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: 'Messages',
          tabBarIcon: ({ focused }) => renderTabIcon(focused, Mail, unreadMsgs),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    width: 44,
    height: 32,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 1,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
});
