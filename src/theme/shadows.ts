import { BoxShadowValue, Platform, ViewStyle } from 'react-native';
import { ThemeColors } from './colors';

export type NeumorphicElevation = 1 | 2 | 3;

export interface NeumorphicLevelMetrics {
  primaryOffset: number;
  primaryBlur: number;
  primaryOpacityLight: number;
  primaryOpacityDark: number;
  highlightOffset: number;
  highlightBlur: number;
  highlightOpacityLight: number;
  highlightOpacityDark: number;
  ambientOffsetY: number;
  ambientBlur: number;
  ambientOpacityLight: number;
  ambientOpacityDark: number;
  insetOffset: number;
  insetBlur: number;
  surfaceShadeDelta: number;
}

export const NEUMORPHIC_ELEVATION_METRICS: Record<NeumorphicElevation, NeumorphicLevelMetrics> = {
  // Level 1 — Minimal depth for repeated timeline post actions
  1: {
    primaryOffset: 2,
    primaryBlur: 5,
    primaryOpacityLight: 0.28,
    primaryOpacityDark: 0.44,
    highlightOffset: -1.5,
    highlightBlur: 4,
    highlightOpacityLight: 0.72,
    highlightOpacityDark: 0.09,
    ambientOffsetY: 1,
    ambientBlur: 2,
    ambientOpacityLight: 0.07,
    ambientOpacityDark: 0.2,
    insetOffset: 2,
    insetBlur: 4,
    surfaceShadeDelta: 0.025,
  },
  // Level 2 — Medium depth for follow, chips, tabs, toggles, search & inputs
  2: {
    primaryOffset: 4,
    primaryBlur: 10,
    primaryOpacityLight: 0.38,
    primaryOpacityDark: 0.52,
    highlightOffset: -3,
    highlightBlur: 8,
    highlightOpacityLight: 0.85,
    highlightOpacityDark: 0.14,
    ambientOffsetY: 2,
    ambientBlur: 4,
    ambientOpacityLight: 0.09,
    ambientOpacityDark: 0.24,
    insetOffset: 3.5,
    insetBlur: 8,
    surfaceShadeDelta: 0.038,
  },
  // Level 3 — Deep sculpted effect for FAB, primary CTAs, login/register, send, slider thumb
  3: {
    primaryOffset: 7,
    primaryBlur: 16,
    primaryOpacityLight: 0.48,
    primaryOpacityDark: 0.58,
    highlightOffset: -4,
    highlightBlur: 12,
    highlightOpacityLight: 0.92,
    highlightOpacityDark: 0.17,
    ambientOffsetY: 2,
    ambientBlur: 6,
    ambientOpacityLight: 0.11,
    ambientOpacityDark: 0.28,
    insetOffset: 5,
    insetBlur: 12,
    surfaceShadeDelta: 0.055,
  },
};

export interface NeumorphicShadowTokens {
  outerShadow: ViewStyle;
  topLeftHighlight: ViewStyle;
  pressedContainer: ViewStyle;
  selectedContainer: ViewStyle;
  trackContainer: ViewStyle;
  getSurfaceGradient: (
    baseHex: string,
    state: 'raised' | 'pressed' | 'selected'
  ) => ViewStyle;
}

function parseHexRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.trim().replace(/^#/, '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return Number.isNaN(r) ? null : { r, g, b };
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return Number.isNaN(r) ? null : { r, g, b };
  }
  return null;
}

export function withAlpha(hexOrColor: string, alpha: number): string {
  const clamped = Math.max(0, Math.min(1, alpha));
  const rgb = parseHexRgb(hexOrColor);
  if (!rgb) return hexOrColor;
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${clamped.toFixed(3)})`;
}

export function shiftLuminance(hex: string, amount: number): string {
  const rgb = parseHexRgb(hex);
  if (!rgb) return hex;
  const adjust = (channel: number) => {
    const next = amount >= 0
      ? channel + (255 - channel) * amount
      : channel * (1 + amount);
    return Math.max(0, Math.min(255, Math.round(next)));
  };
  const r = adjust(rgb.r).toString(16).padStart(2, '0');
  const g = adjust(rgb.g).toString(16).padStart(2, '0');
  const b = adjust(rgb.b).toString(16).padStart(2, '0');
  return `#${r}${g}${b}`;
}

/**
 * Generates multi-layered upper-left lit Soft UI shadow & inset tokens
 * dynamically from the active Light / Dark / High-Contrast theme palette.
 */
export function getNeumorphicShadows(
  colors: ThemeColors,
  isDark: boolean,
  level: NeumorphicElevation,
  enabled = true
): NeumorphicShadowTokens {
  const noopGradient = (): ViewStyle => ({});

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
      trackContainer: {
        backgroundColor: colors.neuTrackBg,
        borderWidth: 1,
        borderColor: colors.border,
      },
      getSurfaceGradient: noopGradient,
    };
  }

  const m = NEUMORPHIC_ELEVATION_METRICS[level];
  const darkShadowBase = isDark ? '#000000' : colors.neuShadowDark;
  const ambientBase = isDark ? '#000000' : colors.textPrimary;
  const highlightBase = colors.neuHighlight;

  const primaryOpacity = isDark ? m.primaryOpacityDark : m.primaryOpacityLight;
  const highlightOpacity = isDark ? m.highlightOpacityDark : m.highlightOpacityLight;
  const ambientOpacity = isDark ? m.ambientOpacityDark : m.ambientOpacityLight;

  // Raised multi-layer shadows (Primary lower-right + Secondary upper-left + Ambient contact + Subtle inner rim)
  const raisedBoxShadows: BoxShadowValue[] = [
    {
      offsetX: m.primaryOffset,
      offsetY: m.primaryOffset,
      blurRadius: m.primaryBlur,
      spreadDistance: 0,
      color: withAlpha(darkShadowBase, primaryOpacity),
    },
    {
      offsetX: m.highlightOffset,
      offsetY: m.highlightOffset,
      blurRadius: m.highlightBlur,
      spreadDistance: 0,
      color: withAlpha(highlightBase, highlightOpacity),
    },
    {
      offsetX: 0,
      offsetY: m.ambientOffsetY,
      blurRadius: m.ambientBlur,
      spreadDistance: 0,
      color: withAlpha(ambientBase, ambientOpacity),
    },
    {
      offsetX: 1,
      offsetY: 1,
      blurRadius: 2,
      spreadDistance: 0,
      color: withAlpha(highlightBase, isDark ? 0.14 : 0.7),
      inset: true,
    },
  ];

  // Pressed recessed shadows (reversed lighting inside concave cavity)
  const pressedBoxShadows: BoxShadowValue[] = [
    {
      offsetX: m.insetOffset,
      offsetY: m.insetOffset,
      blurRadius: m.insetBlur,
      spreadDistance: 0,
      color: withAlpha(isDark ? '#000000' : colors.neuInsetShadow, isDark ? 0.72 : 0.56),
      inset: true,
    },
    {
      offsetX: -Math.max(1.5, m.insetOffset * 0.8),
      offsetY: -Math.max(1.5, m.insetOffset * 0.8),
      blurRadius: Math.max(4, Math.round(m.insetBlur * 0.85)),
      spreadDistance: 0,
      color: withAlpha(colors.neuInsetHighlight, isDark ? 0.22 : 0.88),
      inset: true,
    },
    {
      offsetX: 0,
      offsetY: 1,
      blurRadius: 4,
      spreadDistance: 0,
      color: withAlpha(ambientBase, isDark ? 0.35 : 0.12),
      inset: true,
    },
  ];

  // Selected slightly recessed cavity
  const selectedBoxShadows: BoxShadowValue[] = [
    {
      offsetX: Math.max(1.5, m.insetOffset * 0.65),
      offsetY: Math.max(1.5, m.insetOffset * 0.65),
      blurRadius: Math.max(4, Math.round(m.insetBlur * 0.7)),
      spreadDistance: 0,
      color: withAlpha(isDark ? '#000000' : colors.neuInsetShadow, isDark ? 0.62 : 0.44),
      inset: true,
    },
    {
      offsetX: -Math.max(1.5, m.insetOffset * 0.55),
      offsetY: -Math.max(1.5, m.insetOffset * 0.55),
      blurRadius: Math.max(4, Math.round(m.insetBlur * 0.6)),
      spreadDistance: 0,
      color: withAlpha(colors.neuInsetHighlight, isDark ? 0.2 : 0.82),
      inset: true,
    },
  ];

  const trackBoxShadows: BoxShadowValue[] = [
    {
      offsetX: 3,
      offsetY: 3,
      blurRadius: 7,
      spreadDistance: 0,
      color: withAlpha(isDark ? '#000000' : colors.neuInsetShadow, isDark ? 0.75 : 0.52),
      inset: true,
    },
    {
      offsetX: -2,
      offsetY: -2,
      blurRadius: 6,
      spreadDistance: 0,
      color: withAlpha(colors.neuInsetHighlight, isDark ? 0.18 : 0.85),
      inset: true,
    },
  ];

  const legacyFallbackShadow: ViewStyle =
    Platform.OS === 'ios'
      ? {
          shadowColor: darkShadowBase,
          shadowOffset: { width: m.primaryOffset, height: m.primaryOffset },
          shadowOpacity: primaryOpacity,
          shadowRadius: m.primaryBlur * 0.7,
        }
      : {
          elevation: level === 1 ? 1 : level === 2 ? 3 : 6,
          shadowColor: darkShadowBase,
        };

  const outerShadow: ViewStyle = {
    ...legacyFallbackShadow,
    boxShadow: raisedBoxShadows,
  };

  // Sculpted directional bezel rim (keeps crisp edge clarity across high-contrast and older GPUs)
  const topLeftHighlight: ViewStyle = {
    borderTopWidth: level === 1 ? 0.75 : 1,
    borderLeftWidth: level === 1 ? 0.75 : 1,
    borderTopColor: withAlpha(highlightBase, isDark ? 0.22 : 0.85),
    borderLeftColor: withAlpha(highlightBase, isDark ? 0.2 : 0.8),
    borderBottomWidth: level === 1 ? 0.75 : 1,
    borderRightWidth: level === 1 ? 0.75 : 1,
    borderBottomColor: withAlpha(darkShadowBase, isDark ? 0.55 : 0.32),
    borderRightColor: withAlpha(darkShadowBase, isDark ? 0.55 : 0.32),
  };

  const pressedContainer: ViewStyle = {
    backgroundColor: colors.neuSurfacePressed,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderTopColor: withAlpha(isDark ? '#000000' : colors.neuInsetShadow, isDark ? 0.68 : 0.55),
    borderLeftColor: withAlpha(isDark ? '#000000' : colors.neuInsetShadow, isDark ? 0.68 : 0.55),
    borderBottomWidth: 1,
    borderRightWidth: 1,
    borderBottomColor: withAlpha(colors.neuInsetHighlight, isDark ? 0.24 : 0.85),
    borderRightColor: withAlpha(colors.neuInsetHighlight, isDark ? 0.24 : 0.85),
    elevation: 0,
    shadowOpacity: 0,
    boxShadow: pressedBoxShadows,
  };

  const selectedContainer: ViewStyle = {
    backgroundColor: colors.neuSurfaceSelected,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderTopColor: withAlpha(isDark ? '#000000' : colors.neuInsetShadow, isDark ? 0.55 : 0.45),
    borderLeftColor: withAlpha(isDark ? '#000000' : colors.neuInsetShadow, isDark ? 0.55 : 0.45),
    borderBottomWidth: 1,
    borderRightWidth: 1,
    borderBottomColor: withAlpha(colors.neuInsetHighlight, isDark ? 0.22 : 0.8),
    borderRightColor: withAlpha(colors.neuInsetHighlight, isDark ? 0.22 : 0.8),
    elevation: 0,
    shadowOpacity: 0,
    boxShadow: selectedBoxShadows,
  };

  const trackContainer: ViewStyle = {
    backgroundColor: colors.neuTrackBg,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderTopColor: withAlpha(isDark ? '#000000' : colors.neuInsetShadow, isDark ? 0.65 : 0.5),
    borderLeftColor: withAlpha(isDark ? '#000000' : colors.neuInsetShadow, isDark ? 0.65 : 0.5),
    borderBottomWidth: 1,
    borderRightWidth: 1,
    borderBottomColor: withAlpha(colors.neuInsetHighlight, isDark ? 0.2 : 0.85),
    borderRightColor: withAlpha(colors.neuInsetHighlight, isDark ? 0.2 : 0.85),
    boxShadow: trackBoxShadows,
  };

  const getSurfaceGradient = (
    baseHex: string,
    state: 'raised' | 'pressed' | 'selected'
  ): ViewStyle => {
    if (baseHex === 'transparent') return {};
    const rgb = parseHexRgb(baseHex);
    if (!rgb) return {};

    const d = m.surfaceShadeDelta;
    if (state === 'raised') {
      return {
        experimental_backgroundImage: [
          {
            type: 'linear-gradient',
            direction: '145deg',
            colorStops: [
              { color: shiftLuminance(baseHex, isDark ? d * 1.15 : d * 0.65) },
              { color: shiftLuminance(baseHex, -d * (isDark ? 0.85 : 0.55)) },
            ],
          },
        ],
      };
    }

    // Concave lighting inversion inside pressed or selected cavities
    const inv = d * (state === 'pressed' ? 1.1 : 0.75);
    return {
      experimental_backgroundImage: [
        {
          type: 'linear-gradient',
          direction: '145deg',
          colorStops: [
            { color: shiftLuminance(baseHex, -inv) },
            { color: shiftLuminance(baseHex, isDark ? inv * 0.8 : inv * 0.45) },
          ],
        },
      ],
    };
  };

  return {
    outerShadow,
    topLeftHighlight,
    pressedContainer,
    selectedContainer,
    trackContainer,
    getSurfaceGradient,
  };
}
