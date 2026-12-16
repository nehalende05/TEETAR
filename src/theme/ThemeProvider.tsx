import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, useColorScheme } from 'react-native';
import {
  ThemeColors,
  darkColors,
  highContrastDarkColors,
  highContrastLightColors,
  lightColors,
} from './colors';
import { brandConfig } from './brand';
import { NeumorphicElevation, NeumorphicShadowTokens, getNeumorphicShadows } from './shadows';

export type ThemeAppearance = 'light' | 'dark' | 'system';

export interface DisplaySettingsState {
  appearance: ThemeAppearance;
  highContrast: boolean;
  reducedMotionOverride: boolean;
  neumorphismEnabled: boolean;
  hapticsEnabled: boolean;
  videoAutoplay: boolean;
}

interface ThemeContextValue {
  colors: ThemeColors;
  isDark: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
  neumorphismEnabled: boolean;
  hapticsEnabled: boolean;
  getShadows: (level: NeumorphicElevation) => NeumorphicShadowTokens;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

interface ThemeProviderProps {
  children: React.ReactNode;
  displaySettings: DisplaySettingsState;
}

export function ThemeProvider({ children, displaySettings }: ThemeProviderProps) {
  const systemScheme = useColorScheme();
  const [osReducedMotion, setOsReducedMotion] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) setOsReducedMotion(enabled);
      })
      .catch(() => {});

    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      setOsReducedMotion(enabled);
    });

    return () => {
      mounted = false;
      subscription?.remove();
    };
  }, []);

  const isDark =
    displaySettings.appearance === 'system'
      ? systemScheme === 'dark'
      : displaySettings.appearance === 'dark';

  const colors = useMemo(() => {
    if (displaySettings.highContrast) {
      return isDark ? highContrastDarkColors : highContrastLightColors;
    }
    return isDark ? darkColors : lightColors;
  }, [isDark, displaySettings.highContrast]);

  const reducedMotion = osReducedMotion || displaySettings.reducedMotionOverride;

  const value = useMemo<ThemeContextValue>(
    () => ({
      colors,
      isDark,
      highContrast: displaySettings.highContrast,
      reducedMotion,
      neumorphismEnabled: displaySettings.neumorphismEnabled ?? brandConfig.neumorphismEnabledByDefault,
      hapticsEnabled: displaySettings.hapticsEnabled ?? brandConfig.hapticsEnabledByDefault,
      getShadows: (level: NeumorphicElevation) =>
        getNeumorphicShadows(colors, isDark, level, displaySettings.neumorphismEnabled),
    }),
    [
      colors,
      isDark,
      displaySettings.highContrast,
      reducedMotion,
      displaySettings.neumorphismEnabled,
      displaySettings.hapticsEnabled,
    ]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    // Safe fallback for isolated component tests without wrapping provider
    return {
      colors: lightColors,
      isDark: false,
      highContrast: false,
      reducedMotion: false,
      neumorphismEnabled: true,
      hapticsEnabled: false,
      getShadows: (level) => getNeumorphicShadows(lightColors, false, level, true),
    };
  }
  return ctx;
}
