import { useLocalSearchParams } from 'expo-router';
import { Calendar, MapPin, Users } from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { NeumorphicButton } from '@/components/neumorphic';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function CommunityEventsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const communities = useTeetarStore((s) => s.communities);
  const rsvpCommunityEvent = useTeetarStore((s) => s.rsvpCommunityEvent);

  const community = communities.find((c) => c.id === id);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Community Events" subtitle={community?.name} />
      <ScrollView contentContainerStyle={styles.body}>
        {!community || community.events.length === 0 ? (
          <EmptyState
            title="No upcoming events"
            description="Check back later for scheduled discussions or local meetups."
          />
        ) : (
          community.events.map((ev) => (
            <View
              key={ev.id}
              style={[
                styles.card,
                { backgroundColor: colors.backgroundSecondary, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.title, { color: colors.textPrimary }]}>{ev.title}</Text>
              <Text style={[styles.desc, { color: colors.textSecondary }]}>{ev.description}</Text>

              <View style={styles.metaRow}>
                <Calendar size={14} color={colors.accent} />
                <Text style={[styles.meta, { color: colors.textSecondary }]}>
                  {new Date(ev.startsAt).toLocaleString()}
                </Text>
              </View>
              <View style={styles.metaRow}>
                <MapPin size={14} color={colors.accent} />
                <Text style={[styles.meta, { color: colors.textSecondary }]}>{ev.locationLabel}</Text>
              </View>
              <View style={styles.metaRow}>
                <Users size={14} color={colors.accent} />
                <Text style={[styles.meta, { color: colors.textSecondary }]}>
                  {ev.attendeeIds.length} attending
                </Text>
              </View>

              <View style={styles.rsvpRow}>
                <NeumorphicButton
                  label="Going"
                  size="sm"
                  selected={ev.userResponse === 'going'}
                  variant={ev.userResponse === 'going' ? 'primary' : 'neutral'}
                  onPress={() =>
                    rsvpCommunityEvent(
                      community.id,
                      ev.id,
                      ev.userResponse === 'going' ? null : 'going'
                    )
                  }
                />
                <NeumorphicButton
                  label="Interested"
                  size="sm"
                  selected={ev.userResponse === 'interested'}
                  onPress={() =>
                    rsvpCommunityEvent(
                      community.id,
                      ev.id,
                      ev.userResponse === 'interested' ? null : 'interested'
                    )
                  }
                />
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { padding: spacing.base, gap: spacing.md },
  card: { padding: spacing.base, borderRadius: radii.lg, borderWidth: 1, gap: spacing.sm },
  title: { fontSize: typography.size.lg, fontWeight: typography.weight.bold },
  desc: { fontSize: typography.size.sm, lineHeight: typography.lineHeight.sm },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  meta: { fontSize: typography.size.xs },
  rsvpRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
});
