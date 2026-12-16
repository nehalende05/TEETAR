import { Platform, ViewStyle } from 'react-native';
import { ThemeColors } from './colors';

export type NeumorphicElevation = 1 | 2 | 3;

export interface NeumorphicShadowTokens {
  outerShadow: ViewStyle;
  topLeftHighlight: ViewStyle;
  pressedContainer: ViewStyle;
  selectedContainer: ViewStyle;
}

/**
 * Generates platform-compatible Soft UI elevation tokens for 3 depth levels.
 * Top-left light source -> highlight border/bevel on top & left,
 * soft shadow extending toward bottom-right.
 */
export function getNeumorphicShadows(
  colors: ThemeColors,
  isDark: boolean,
  level: NeumorphicElevation,
  enabled = true
): NeumorphicShadowTokens {
  if (!enabled) {
    return {
      outerShadow: {
        borderWidth: 1,
        borderColor: colors.border,
      },
      topLeftHighlight: {},
      pressedContainer: {
        backgroundColor: colors.neuSurfacePressed,
        borderWidth: 1,
        borderColor: colors.border,
      },
      selectedContainer: {
        backgroundColor: colors.accentSoft,
        borderWidth: 1,
        borderColor: colors.accent,
      },
    };
  }

  const metrics = {
    1: { offset: 2, radius: 4, elevation: 2, opacityLight: 0.55, opacityDark: 0.45 },
    2: { offset: 4, radius: 7, elevation: 4, opacityLight: 0.72, opacityDark: 0.62 },
    3: { offset: 6, radius: 11, elevation: 7, opacityLight: 0.85, opacityDark: 0.78 },
  }[level];

  const outerShadow: ViewStyle =
    Platform.OS === 'ios'
      ? {
          shadowColor: colors.neuShadowDark,
          shadowOffset: { width: metrics.offset, height: metrics.offset },
          shadowOpacity: isDark ? metrics.opacityDark : metrics.opacityLight,
          shadowRadius: metrics.radius,
        }
      : {
          elevation: metrics.elevation,
          shadowColor: colors.neuShadowDark,
        };

  // Layered top-left light rim + bottom-right soft edge works across Android, iOS, and Web
  const topLeftHighlight: ViewStyle = {
    borderTopWidth: level === 1 ? 1 : 1.25,
    borderLeftWidth: level === 1 ? 1 : 1.25,
    borderTopColor: colors.neuHighlight,
    borderLeftColor: colors.neuHighlight,
    borderBottomWidth: 1,
    borderRightWidth: 1,
    borderBottomColor: colors.neuShadowDark,
    borderRightColor: colors.neuShadowDark,
  };

  // Recessed / concave pressed simulation: top-left gets dark inset shadow, bottom-right gets subtle highlight
  const pressedContainer: ViewStyle = {
    backgroundColor: colors.neuSurfacePressed,
    borderTopWidth: level === 1 ? 1.25 : 1.5,
    borderLeftWidth: level === 1 ? 1.25 : 1.5,
    borderTopColor: colors.neuInsetShadow,
    borderLeftColor: colors.neuInsetShadow,
    borderBottomWidth: 1,
    borderRightWidth: 1,
    borderBottomColor: colors.neuInsetHighlight,
    borderRightColor: colors.neuInsetHighlight,
    elevation: 0,
    shadowOpacity: 0,
  };

  const selectedContainer: ViewStyle = {
    backgroundColor: colors.neuSurfaceSelected,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    borderTopColor: colors.neuInsetShadow,
    borderLeftColor: colors.neuInsetShadow,
    borderBottomWidth: 1,
    borderRightWidth: 1,
    borderBottomColor: colors.neuInsetHighlight,
    borderRightColor: colors.neuInsetHighlight,
    elevation: 0,
    shadowOpacity: 0,
  };

  return {
    outerShadow,
    topLeftHighlight,
    pressedContainer,
    selectedContainer,
  };
}
