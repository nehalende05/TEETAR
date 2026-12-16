import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { NeumorphicButton } from '../neumorphic/NeumorphicButton';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  icon,
}: EmptyStateProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.container}>
      {icon ? <View style={styles.icon}>{icon}</View> : null}
      <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
      <Text style={[styles.desc, { color: colors.textSecondary }]}>{description}</Text>
      {actionLabel && onAction ? (
        <View style={styles.cta}>
          <NeumorphicButton label={actionLabel} variant="primary" size="sm" onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}

export function PostSkeleton() {
  const { colors } = useTheme();
  return (
    <View style={[styles.skelRow, { borderBottomColor: colors.borderSubtle }]}>
      <View style={[styles.skelAvatar, { backgroundColor: colors.surfaceElevated }]} />
      <View style={styles.skelBody}>
        <View style={[styles.skelLine, { width: '55%', backgroundColor: colors.surfaceElevated }]} />
        <View style={[styles.skelLine, { width: '92%', backgroundColor: colors.surfaceElevated }]} />
        <View style={[styles.skelLine, { width: '76%', backgroundColor: colors.surfaceElevated }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing['2xl'],
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  icon: {
    marginBottom: spacing.xs,
  },
  title: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
    textAlign: 'center',
  },
  desc: {
    fontSize: typography.size.sm,
    lineHeight: typography.lineHeight.sm,
    textAlign: 'center',
  },
  cta: {
    marginTop: spacing.sm,
  },
  skelRow: {
    flexDirection: 'row',
    padding: spacing.base,
    gap: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  skelAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  skelBody: {
    flex: 1,
    gap: spacing.sm,
  },
  skelLine: {
    height: 12,
    borderRadius: radii.xs,
  },
});
