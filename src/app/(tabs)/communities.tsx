import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Lock, Plus, Users } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NeumorphicButton, NeumorphicChip, NeumorphicIconButton } from '@/components/neumorphic';
import { EmptyState } from '@/components/ui/EmptyState';
import { ALL_INTERESTS } from '@/demo/seedProfiles';
import { useTeetarStore } from '@/stores/useTeetarStore';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function CommunitiesDirectoryScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const communities = useTeetarStore((s) => s.communities);
  const joinedCommunityIds = useTeetarStore((s) => s.joinedCommunityIds);
  const toggleJoinCommunity = useTeetarStore((s) => s.toggleJoinCommunity);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [viewFilter, setViewFilter] = useState<'all' | 'joined' | 'smaller'>('all');

  const filtered = useMemo(() => {
    return communities
      .filter((c) => {
        if (viewFilter === 'joined' && !joinedCommunityIds.includes(c.id)) return false;
        if (selectedCategory !== 'All' && c.category !== selectedCategory) return false;
        return true;
      })
      .sort((a, b) =>
        viewFilter === 'smaller'
          ? a.memberCount - b.memberCount
          : Number(joinedCommunityIds.includes(b.id)) - Number(joinedCommunityIds.includes(a.id))
      );
  }, [communities, joinedCommunityIds, selectedCategory, viewFilter]);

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
            <Text style={[styles.title, { color: colors.textPrimary }]}>Communities</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Interest-driven spaces ranked by relevance, not size alone
            </Text>
          </View>
          <NeumorphicIconButton
            size="md"
            elevation={2}
            icon={({ color }) => <Plus size={20} color={color} />}
            accessibilityLabel="Create community"
            onPress={() => router.push('/communities/create')}
          />
        </View>

        <View style={styles.viewTabs}>
          <NeumorphicChip
            label="All"
            size="sm"
            selected={viewFilter === 'all'}
            onPress={() => setViewFilter('all')}
          />
          <NeumorphicChip
            label={`Joined (${joinedCommunityIds.length})`}
            size="sm"
            selected={viewFilter === 'joined'}
            onPress={() => setViewFilter('joined')}
          />
          <NeumorphicChip
            label="Discover smaller"
            size="sm"
            selected={viewFilter === 'smaller'}
            onPress={() => setViewFilter('smaller')}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.catScroll}
        >
          {['All', ...ALL_INTERESTS].map((cat) => (
            <NeumorphicChip
              key={cat}
              label={cat}
              size="sm"
              selected={selectedCategory === cat}
              onPress={() => setSelectedCategory(cat)}
            />
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(c) => c.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const isJoined = joinedCommunityIds.includes(item.id);
          return (
            <Pressable
              onPress={() => router.push(`/communities/${item.id}`)}
              style={[
                styles.card,
                {
                  backgroundColor: colors.background,
                  borderBottomColor: colors.borderSubtle,
                },
              ]}
            >
              <Image
                source={{ uri: item.coverUrl }}
                contentFit="cover"
                style={[styles.cover, { backgroundColor: colors.surfaceElevated }]}
              />
              <View style={styles.cardBody}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardTitleWrap}>
                    <Text style={[styles.commName, { color: colors.textPrimary }]}>
                      {item.name}
                    </Text>
                    <View style={styles.metaRow}>
                      <Users size={12} color={colors.textMuted} />
                      <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                        {item.memberCount} members · {item.category}
                      </Text>
                      {item.privacy !== 'public' ? (
                        <View style={styles.privacyTag}>
                          <Lock size={11} color={colors.warning} />
                          <Text style={[styles.privacyText, { color: colors.warning }]}>
                            {item.privacy}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  </View>
                  <NeumorphicButton
                    label={isJoined ? 'Joined' : 'Join'}
                    size="sm"
                    selected={isJoined}
                    variant={isJoined ? 'neutral' : 'primary'}
                    onPress={() => toggleJoinCommunity(item.id)}
                  />
                </View>

                <Text numberOfLines={2} style={[styles.desc, { color: colors.textSecondary }]}>
                  {item.description}
                </Text>
              </View>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            title="No communities in this filter"
            description="Create a new interest-based community or clear filters."
            actionLabel="Create Community"
            onAction={() => router.push('/communities/create')}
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
    gap: spacing.sm,
  },
  title: {
    fontSize: typography.size.xl,
    fontWeight: typography.weight.bold,
  },
  subtitle: {
    fontSize: typography.size.xs,
    marginTop: 1,
  },
  viewTabs: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  catScroll: {
    gap: spacing.sm,
  },
  listContent: {
    paddingBottom: spacing.xl,
  },
  card: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingBottom: spacing.md,
  },
  cover: {
    width: '100%',
    height: 110,
  },
  cardBody: {
    paddingHorizontal: spacing.base,
    paddingTop: spacing.md,
    gap: spacing.xs + 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cardTitleWrap: {
    flex: 1,
    gap: 3,
  },
  commName: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 5,
  },
  metaText: {
    fontSize: typography.size.xs,
  },
  privacyTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  privacyText: {
    fontSize: 11,
    fontWeight: typography.weight.bold,
    textTransform: 'capitalize',
  },
  desc: {
    fontSize: typography.size.sm,
    lineHeight: typography.lineHeight.sm,
  },
});
