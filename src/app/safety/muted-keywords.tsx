import { Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { NeumorphicButton, NeumorphicChip, NeumorphicIconButton } from '@/components/neumorphic';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { MuteDuration, MutedKeyword } from '@/types';

export default function MutedKeywordsScreen() {
  const { colors, getShadows } = useTheme();
  const inputTrack = getShadows(2).trackContainer;
  const mutedKeywords = useTeetarStore((s) => s.mutedKeywords);
  const addMutedKeyword = useTeetarStore((s) => s.addMutedKeyword);
  const removeMutedKeyword = useTeetarStore((s) => s.removeMutedKeyword);

  const [term, setTerm] = useState('');
  const [matchType, setMatchType] = useState<MutedKeyword['matchType']>('word');
  const [duration, setDuration] = useState<MuteDuration>('7d');

  const handleAdd = () => {
    if (!term.trim()) return;
    addMutedKeyword(term, matchType, duration);
    setTerm('');
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Muted Keywords"
        subtitle="Filter words, phrases, hashtags & topics with auto-expiry"
      />
      <ScrollView contentContainerStyle={styles.body}>
        <View style={[styles.card, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
          <TextInput
            value={term}
            onChangeText={setTerm}
            placeholder="Word, phrase, #hashtag, or topic"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              inputTrack,
              { color: colors.textPrimary, backgroundColor: colors.neuTrackBg },
            ]}
          />

          <Text style={[styles.label, { color: colors.textPrimary }]}>Match type</Text>
          <View style={styles.chips}>
            {(['word', 'phrase', 'hashtag', 'topic'] as const).map((t) => (
              <NeumorphicChip
                key={t}
                size="sm"
                label={t}
                selected={matchType === t}
                onPress={() => setMatchType(t)}
              />
            ))}
          </View>

          <Text style={[styles.label, { color: colors.textPrimary }]}>Duration</Text>
          <View style={styles.chips}>
            {(
              [
                ['24h', '24 hours'],
                ['7d', '7 days'],
                ['30d', '30 days'],
                ['forever', 'Until removed'],
              ] as const
            ).map(([d, label]) => (
              <NeumorphicChip
                key={d}
                size="sm"
                label={label}
                selected={duration === d}
                onPress={() => setDuration(d)}
              />
            ))}
          </View>

          <NeumorphicButton
            label="Add mute rule"
            variant="primary"
            size="sm"
            disabled={!term.trim()}
            onPress={handleAdd}
          />
        </View>

        {mutedKeywords.map((kw) => (
          <View key={kw.id} style={[styles.kwRow, { borderBottomColor: colors.borderSubtle }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.kwTerm, { color: colors.textPrimary }]}>{kw.term}</Text>
              <Text style={[styles.kwMeta, { color: colors.textSecondary }]}>
                {kw.matchType} ·{' '}
                {kw.expiresAt
                  ? `Expires ${new Date(kw.expiresAt).toLocaleDateString()}`
                  : 'Until manually removed'}
              </Text>
            </View>
            <NeumorphicIconButton
              size="sm"
              icon={({ color }) => <Trash2 size={16} color={color} />}
              accessibilityLabel={`Remove muted keyword ${kw.term}`}
              onPress={() => removeMutedKeyword(kw.id)}
            />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { padding: spacing.base, gap: spacing.md },
  card: { padding: spacing.base, borderRadius: radii.lg, borderWidth: 1, gap: spacing.sm },
  input: {
    minHeight: 46,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: typography.size.base,
  },
  label: { fontSize: typography.size.xs, fontWeight: typography.weight.bold, marginTop: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  kwRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  kwTerm: { fontSize: typography.size.base, fontWeight: typography.weight.bold },
  kwMeta: { fontSize: typography.size.xs, marginTop: 2 },
});
