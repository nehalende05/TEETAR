import { Easing } from 'react-native-reanimated';

export const animations = {
  pressDurationMs: 135,
  releaseDurationMs: 165,
  toggleDurationMs: 170,
  pressScale: 0.97,
  fabPressScale: 0.95,
  pressTranslatePx: 0.85,
  fabPressTranslatePx: 1.25,
  easingOut: Easing.out(Easing.cubic),
  springConfig: {
    damping: 20,
    stiffness: 290,
    mass: 0.75,
  },
} as const;
