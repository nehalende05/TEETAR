import { useVideoPlayer, VideoView } from 'expo-video';
import { Play } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { useTeetarStore } from '@/stores/useTeetarStore';

interface TeetarVideoPlayerProps {
  url: string;
  thumbnailUrl?: string;
  aspectRatio?: number;
  altText?: string;
}

export function TeetarVideoPlayer({
  url,
  thumbnailUrl,
  aspectRatio = 16 / 9,
  altText,
}: TeetarVideoPlayerProps) {
  const { colors } = useTheme();
  const videoAutoplay = useTeetarStore((s) => s.display.videoAutoplay);
  const [activated, setActivated] = useState(videoAutoplay);

  if (!activated) {
    return (
      <Pressable
        onPress={() => setActivated(true)}
        accessibilityRole="button"
        accessibilityLabel={altText ? `Play video: ${altText}` : 'Play video'}
        style={[
          styles.container,
          { aspectRatio, backgroundColor: colors.surfaceElevated, borderColor: colors.borderSubtle },
        ]}
      >
        {thumbnailUrl ? (
          <Image
            source={{ uri: thumbnailUrl }}
            contentFit="cover"
            style={StyleSheet.absoluteFill}
            accessibilityLabel={altText}
          />
        ) : null}
        <View style={styles.overlay}>
          <View style={[styles.playCircle, { backgroundColor: colors.accent }]}>
            <Play size={22} color="#FFFFFF" fill="#FFFFFF" />
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Tap to play · Autoplay off</Text>
          </View>
        </View>
      </Pressable>
    );
  }

  return <ActiveVideoView url={url} aspectRatio={aspectRatio} />;
}

function ActiveVideoView({ url, aspectRatio }: { url: string; aspectRatio: number }) {
  const { colors } = useTheme();
  const player = useVideoPlayer(url, (p) => {
    p.loop = false;
    p.play();
  });

  return (
    <View
      style={[
        styles.container,
        { aspectRatio, backgroundColor: '#000000', borderColor: colors.borderSubtle },
      ]}
    >
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="contain"
        nativeControls
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: radii.md,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    marginTop: spacing.sm,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0,0,0,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  playCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    backgroundColor: 'rgba(15,20,25,0.78)',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: typography.size.xs,
    fontWeight: typography.weight.medium,
  },
});
