import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  BadgeCheck,
  Bot,
  Building2,
  Landmark,
  Smile,
  Sparkles,
} from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { ContentSource, VerificationType } from '@/types';
import { NeumorphicButton } from '../neumorphic/NeumorphicButton';

interface VerificationBadgeProps {
  type: VerificationType;
  source?: ContentSource;
  organizationAffiliation?: string;
  verificationNote?: string;
  size?: number;
}

const BADGE_INFO: Record<
  Exclude<VerificationType, 'none'>,
  { title: string; subtitle: string; detail: string }
> = {
  individual: {
    title: 'Verified Individual',
    subtitle: 'Identity Confirmed (Non-Paid)',
    detail:
      'Confirms that this account belongs to the named individual via identity review. Verification does not imply endorsement or accuracy of every post.',
  },
  organization: {
    title: 'Verified Organisation',
    subtitle: 'Official Organisation Account',
    detail:
      'Confirms institutional or organisational ownership. Independent from paid subscriptions.',
  },
  government: {
    title: 'Public Institution',
    subtitle: 'Government or Civic Authority',
    detail:
      'Identifies a public civic service, municipal body, or government institution.',
  },
  premium: {
    title: 'Supporter / Premium Perk',
    subtitle: 'Paid Subscription — Not Identity Verification',
    detail:
      'This badge indicates an optional supporter plan only. It does NOT confirm identity and cannot be used to buy verification.',
  },
  bot: {
    title: 'Automated Account',
    subtitle: 'Clearly Labelled Bot',
    detail:
      'Posts from this account are generated automatically by software or scheduled telemetry.',
  },
  parody: {
    title: 'Parody / Satire Account',
    subtitle: 'Not Affiliated With Official Entities',
    detail:
      'This account posts satire, commentary, or fan fiction and is explicitly labelled to prevent impersonation.',
  },
};

export function VerificationBadge({
  type,
  source = 'demo',
  organizationAffiliation,
  verificationNote,
  size = 15,
}: VerificationBadgeProps) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);

  if (type === 'none') return null;

  const info = BADGE_INFO[type];
  const color =
    type === 'individual'
      ? colors.verifiedIndividual
      : type === 'organization'
        ? colors.verifiedOrg
        : type === 'government'
          ? colors.verifiedGov
          : type === 'premium'
            ? colors.premiumBadge
            : type === 'bot'
              ? colors.botBadge
              : colors.parodyBadge;

  const renderIcon = () => {
    switch (type) {
      case 'individual':
        return <BadgeCheck size={size} color={color} />;
      case 'organization':
        return <Building2 size={size} color={color} />;
      case 'government':
        return <Landmark size={size} color={color} />;
      case 'premium':
        return <Sparkles size={size} color={color} />;
      case 'bot':
        return <Bot size={size} color={color} />;
      case 'parody':
        return <Smile size={size} color={color} />;
    }
  };

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={`${info.title}. Tap for verification explanation.`}
        style={styles.badgeTrigger}
      >
        {renderIcon()}
        {type === 'bot' || type === 'parody' ? (
          <Text style={[styles.tagText, { color }]}>
            {type === 'bot' ? 'BOT' : 'PARODY'}
          </Text>
        ) : null}
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable
            onPress={() => {}}
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.headerRow}>
              {renderIcon()}
              <View style={styles.headerText}>
                <Text style={[styles.title, { color: colors.textPrimary }]}>{info.title}</Text>
                <Text style={[styles.subtitle, { color }]}>{info.subtitle}</Text>
              </View>
            </View>

            <Text style={[styles.detail, { color: colors.textSecondary }]}>{info.detail}</Text>

            {organizationAffiliation ? (
              <View style={[styles.metaBox, { backgroundColor: colors.backgroundSecondary }]}>
                <Text style={[styles.metaLabel, { color: colors.textMuted }]}>
                  Affiliated with: {organizationAffiliation}
                </Text>
              </View>
            ) : null}

            {verificationNote ? (
              <Text style={[styles.noteText, { color: colors.textMuted }]}>{verificationNote}</Text>
            ) : null}

            <Text style={[styles.sourceNote, { color: colors.textMuted }]}>
              Source: {source === 'demo' ? 'Simulated Demo Verification' : source === 'teetar_native' ? 'Teetar Native Verification' : 'External X Account Metadata'}
            </Text>

            <View style={styles.actions}>
              <NeumorphicButton
                label="Got it"
                variant="primary"
                size="sm"
                onPress={() => setOpen(false)}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  badgeTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginLeft: 4,
  },
  tagText: {
    fontSize: 10,
    fontWeight: typography.weight.bold,
    letterSpacing: 0.4,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.52)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
  },
  subtitle: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    marginTop: 2,
  },
  detail: {
    fontSize: typography.size.base,
    lineHeight: typography.lineHeight.base,
  },
  metaBox: {
    padding: spacing.sm,
    borderRadius: radii.sm,
  },
  metaLabel: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },
  noteText: {
    fontSize: typography.size.xs,
  },
  sourceNote: {
    fontSize: typography.size.xs,
    fontStyle: 'italic',
  },
  actions: {
    alignItems: 'flex-end',
  },
});
