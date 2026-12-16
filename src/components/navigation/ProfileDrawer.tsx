import { router } from 'expo-router';
import {
  Activity,
  BadgeCheck,
  BarChart3,
  Bookmark,
  FolderHeart,
  List,
  LogOut,
  Moon,
  Newspaper,
  Settings,
  Shield,
  ShieldAlert,
  Sliders,
  Sun,
  User,
  Users,
  X,
} from 'lucide-react-native';
import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeProvider';
import { brandConfig } from '@/theme/brand';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { formatCompactCount } from '@/utils/formatters';
import { NeumorphicButton } from '../neumorphic/NeumorphicButton';
import { NeumorphicIconButton } from '../neumorphic/NeumorphicIconButton';
import { Avatar } from '../ui/Avatar';
import { VerificationBadge } from '../ui/VerificationBadge';

export function ProfileDrawer() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const drawerOpen = useTeetarStore((s) => s.drawerOpen);
  const setDrawerOpen = useTeetarStore((s) => s.setDrawerOpen);
  const auth = useTeetarStore((s) => s.auth);
  const profilesById = useTeetarStore((s) => s.profilesById);
  const followedIds = useTeetarStore((s) => s.followedIds);
  const followerIds = useTeetarStore((s) => s.followerIds);
  const updateDisplay = useTeetarStore((s) => s.updateDisplay);
  const signOut = useTeetarStore((s) => s.signOut);
  const signInDemo = useTeetarStore((s) => s.signInDemo);

  const me = profilesById[auth.currentUserId];
  if (!drawerOpen || !me) return null;

  const navigate = (path: string) => {
    setDrawerOpen(false);
    router.push(path as never);
  };

  return (
    <Modal
      visible={drawerOpen}
      transparent
      animationType="fade"
      onRequestClose={() => setDrawerOpen(false)}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.scrim} onPress={() => setDrawerOpen(false)} />
        <View
          style={[
            styles.drawer,
            {
              backgroundColor: colors.background,
              borderRightColor: colors.border,
              paddingTop: insets.top + spacing.md,
              paddingBottom: insets.bottom + spacing.md,
            },
          ]}
        >
          <View style={styles.topBar}>
            <Text style={[styles.wordmark, { color: colors.textPrimary }]}>
              {brandConfig.wordmarkText}
            </Text>
            <NeumorphicIconButton
              size="sm"
              elevation={1}
              icon={({ color }) => <X size={18} color={color} />}
              accessibilityLabel="Close profile drawer"
              onPress={() => setDrawerOpen(false)}
            />
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
            {/* Profile Summary */}
            <Pressable
              onPress={() => navigate(`/profile/${me.id}`)}
              style={[styles.profileBlock, { borderBottomColor: colors.borderSubtle }]}
            >
              <Avatar uri={me.avatarUrl} name={me.displayName} size={52} />
              <View style={styles.nameRow}>
                <Text style={[styles.displayName, { color: colors.textPrimary }]}>
                  {me.displayName}
                </Text>
                <VerificationBadge
                  type={me.verificationType}
                  source={me.source}
                  organizationAffiliation={me.organizationAffiliation}
                />
              </View>
              <Text style={[styles.username, { color: colors.textSecondary }]}>@{me.username}</Text>

              <View style={styles.statsRow}>
                <Text style={[styles.statText, { color: colors.textSecondary }]}>
                  <Text style={{ color: colors.textPrimary, fontWeight: typography.weight.bold }}>
                    {formatCompactCount(followedIds.length)}
                  </Text>{' '}
                  Following
                </Text>
                <Text style={[styles.statText, { color: colors.textSecondary }]}>
                  <Text style={{ color: colors.textPrimary, fontWeight: typography.weight.bold }}>
                    {formatCompactCount(followerIds.length)}
                  </Text>{' '}
                  Followers
                </Text>
              </View>
            </Pressable>

            {/* Demo / Live status pill */}
            <View
              style={[
                styles.modeCard,
                { backgroundColor: colors.backgroundSecondary, borderColor: colors.borderSubtle },
              ]}
            >
              <Text style={[styles.modeTitle, { color: colors.demoBadge }]}>
                {auth.isDemoMode ? 'DEMO MODE ACTIVE' : 'CONNECTED MODE'}
              </Text>
              <Text style={[styles.modeDesc, { color: colors.textSecondary }]}>
                Role: {me.role.toUpperCase()} · Live X API disabled by default
              </Text>
            </View>

            {/* 13 Required Drawer Navigation Items */}
            <DrawerItem
              icon={<User size={20} color={colors.textPrimary} />}
              label="User Profile"
              onPress={() => navigate(`/profile/${me.id}`)}
            />
            <DrawerItem
              icon={<Bookmark size={20} color={colors.textPrimary} />}
              label="Bookmarks"
              onPress={() => navigate('/bookmarks')}
            />
            <DrawerItem
              icon={<FolderHeart size={20} color={colors.textPrimary} />}
              label="Bookmark Folders"
              onPress={() => navigate('/bookmarks/folders')}
            />
            <DrawerItem
              icon={<List size={20} color={colors.textPrimary} />}
              label="Lists"
              onPress={() => navigate('/lists')}
            />
            <DrawerItem
              icon={<Users size={20} color={colors.textPrimary} />}
              label="Communities"
              onPress={() => navigate('/(tabs)/communities')}
            />
            <DrawerItem
              icon={<BarChart3 size={20} color={colors.textPrimary} />}
              label="Creator Analytics"
              onPress={() => navigate('/analytics')}
            />
            <DrawerItem
              icon={<Newspaper size={20} color={colors.textPrimary} />}
              label="Daily Digest"
              onPress={() => navigate('/digest')}
            />
            <DrawerItem
              icon={<BadgeCheck size={20} color={colors.textPrimary} />}
              label="Verification"
              onPress={() => navigate('/verification/status')}
            />
            <DrawerItem
              icon={<Shield size={20} color={colors.textPrimary} />}
              label="Safety Centre"
              onPress={() => navigate('/safety')}
            />
            <DrawerItem
              icon={<ShieldAlert size={20} color={colors.textPrimary} />}
              label="Reports & Appeals"
              onPress={() => navigate('/reports')}
            />
            <DrawerItem
              icon={<Settings size={20} color={colors.textPrimary} />}
              label="Settings & Privacy"
              onPress={() => navigate('/settings')}
            />
            <DrawerItem
              icon={<Sliders size={20} color={colors.textPrimary} />}
              label="Display Preferences"
              onPress={() => navigate('/settings/display')}
            />

            {/* Restricted Admin Moderation & API Usage */}
            <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />
            {me.role === 'admin' || me.role === 'moderator' ? (
              <>
                <DrawerItem
                  icon={<ShieldAlert size={20} color={colors.warning} />}
                  label="Admin Moderation Console"
                  onPress={() => navigate('/admin/moderation')}
                />
                <DrawerItem
                  icon={<Activity size={20} color={colors.warning} />}
                  label="API Usage & Budget"
                  onPress={() => navigate('/admin/api-usage')}
                />
              </>
            ) : (
              <DrawerItem
                icon={<ShieldAlert size={20} color={colors.textMuted} />}
                label="Switch to Demo Admin (@maya_mod)"
                onPress={() => {
                  signInDemo(true);
                  setDrawerOpen(false);
                }}
              />
            )}

            {me.role === 'admin' ? (
              <DrawerItem
                icon={<User size={20} color={colors.textMuted} />}
                label="Switch back to @alex_rivera"
                onPress={() => {
                  signInDemo(false);
                  setDrawerOpen(false);
                }}
              />
            ) : null}
          </ScrollView>

          {/* Bottom quick theme & logout */}
          <View style={[styles.footer, { borderTopColor: colors.borderSubtle }]}>
            <NeumorphicIconButton
              size="md"
              elevation={2}
              icon={({ color }) =>
                isDark ? <Sun size={18} color={color} /> : <Moon size={18} color={color} />
              }
              accessibilityLabel="Toggle light and dark theme"
              onPress={() =>
                updateDisplay({
                  appearance: isDark ? 'light' : 'dark',
                })
              }
            />
            <NeumorphicButton
              label="Logout"
              size="sm"
              icon={({ color, size }) => <LogOut size={size} color={color} />}
              onPress={() => {
                signOut();
                router.replace('/(auth)/login');
              }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

function DrawerItem({
  icon,
  label,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} style={styles.drawerItem} accessibilityRole="button">
      {icon}
      <Text style={[styles.drawerItemText, { color: colors.textPrimary }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  scrim: {
    position: 'absolute',
    inset: 0,
  },
  drawer: {
    width: '82%',
    maxWidth: 330,
    height: '100%',
    borderRightWidth: 1,
    paddingHorizontal: spacing.base,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  wordmark: {
    fontSize: typography.size.xl,
    fontWeight: typography.weight.extrabold,
    letterSpacing: -0.5,
  },
  scrollBody: {
    paddingBottom: spacing.lg,
  },
  profileBlock: {
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    marginBottom: spacing.md,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  displayName: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
  },
  username: {
    fontSize: typography.size.sm,
    marginTop: 1,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.base,
    marginTop: spacing.sm,
  },
  statText: {
    fontSize: typography.size.sm,
  },
  modeCard: {
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.sm + 2,
    marginBottom: spacing.sm,
  },
  modeTitle: {
    fontSize: 11,
    fontWeight: typography.weight.bold,
    letterSpacing: 0.4,
  },
  modeDesc: {
    fontSize: typography.size.xs,
    marginTop: 2,
  },
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 44,
    paddingVertical: spacing.xs,
  },
  drawerItemText: {
    fontSize: typography.size.base,
    fontWeight: typography.weight.semibold,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
