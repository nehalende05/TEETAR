import { Easing } from 'react-native-reanimated';

export const animations = {
  pressDurationMs: 135,
  releaseDurationMs: 165,
  toggleDurationMs: 170,
  pressScale: 0.97,
  fabPressScale: 0.95,
  easingOut: Easing.out(Easing.cubic),
  springConfig: {
    damping: 18,
    stiffness: 260,
    mass: 0.7,
  },
} as const;
