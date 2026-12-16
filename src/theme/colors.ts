export interface ThemeColors {
  // Core timeline & surface hierarchy (kept flat & clean for readability)
  background: string;
  backgroundSecondary: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  borderSubtle: string;

  // Text
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;

  // Temporary restrained accent
  accent: string;
  accentPressed: string;
  accentSoft: string;
  accentText: string;

  // Semantic statuses
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  info: string;
  infoSoft: string;

  // Interaction metrics (familiar X-inspired)
  like: string;
  repost: string;
  bookmark: string;

  // Verification & label indicators
  verifiedIndividual: string;
  verifiedOrg: string;
  verifiedGov: string;
  premiumBadge: string;
  botBadge: string;
  parodyBadge: string;
  demoBadge: string;
  liveXBadge: string;

  // Neumorphic Soft UI tokens (independent per mode, never inverted naively)
  neuSurface: string;
  neuSurfacePressed: string;
  neuSurfaceSelected: string;
  neuHighlight: string;
  neuShadowDark: string;
  neuInsetShadow: string;
  neuInsetHighlight: string;
  neuTrackBg: string;
  neuDisabledBg: string;
  neuDisabledText: string;
  focusRing: string;
}

export const lightColors: ThemeColors = {
  background: '#FFFFFF',
  backgroundSecondary: '#F7F9FB',
  surface: '#FFFFFF',
  surfaceElevated: '#F3F6FA',
  border: '#E6ECF0',
  borderSubtle: '#EFF3F4',

  textPrimary: '#0F1419',
  textSecondary: '#536471',
  textMuted: '#6E7D8B',
  textInverse: '#FFFFFF',

  accent: '#1D9BF0',
  accentPressed: '#1A8CD8',
  accentSoft: '#E8F5FE',
  accentText: '#FFFFFF',

  success: '#00BA7C',
  successSoft: '#E6F8F1',
  warning: '#D97706',
  warningSoft: '#FEF3C7',
  danger: '#E0245E',
  dangerSoft: '#FCE8EF',
  info: '#2563EB',
  infoSoft: '#EFF6FF',

  like: '#F91880',
  repost: '#00BA7C',
  bookmark: '#1D9BF0',

  verifiedIndividual: '#1D9BF0',
  verifiedOrg: '#D97706',
  verifiedGov: '#64748B',
  premiumBadge: '#7C3AED',
  botBadge: '#475569',
  parodyBadge: '#0891B2',
  demoBadge: '#6366F1',
  liveXBadge: '#0F1419',

  neuSurface: '#F1F4F9',
  neuSurfacePressed: '#E6EBF3',
  neuSurfaceSelected: '#E3EEF9',
  neuHighlight: '#FFFFFF',
  neuShadowDark: '#CDD5E1',
  neuInsetShadow: '#C2CCD9',
  neuInsetHighlight: '#FFFFFF',
  neuTrackBg: '#E4E9F2',
  neuDisabledBg: '#ECEFF4',
  neuDisabledText: '#9AA6B2',
  focusRing: '#1D9BF0',
};

export const darkColors: ThemeColors = {
  background: '#000000',
  backgroundSecondary: '#0C0F14',
  surface: '#0A0D12',
  surfaceElevated: '#151921',
  border: '#2F3336',
  borderSubtle: '#1E2228',

  textPrimary: '#E7E9EA',
  textSecondary: '#8B98A5',
  textMuted: '#71767B',
  textInverse: '#0F1419',

  accent: '#1D9BF0',
  accentPressed: '#1A8CD8',
  accentSoft: '#0E2436',
  accentText: '#FFFFFF',

  success: '#00BA7C',
  successSoft: '#0A291F',
  warning: '#F59E0B',
  warningSoft: '#2E2009',
  danger: '#F4212E',
  dangerSoft: '#330B10',
  info: '#60A5FA',
  infoSoft: '#0F223D',

  like: '#F91880',
  repost: '#00BA7C',
  bookmark: '#1D9BF0',

  verifiedIndividual: '#1D9BF0',
  verifiedOrg: '#F59E0B',
  verifiedGov: '#94A3B8',
  premiumBadge: '#A78BFA',
  botBadge: '#94A3B8',
  parodyBadge: '#22D3EE',
  demoBadge: '#818CF8',
  liveXBadge: '#E7E9EA',

  neuSurface: '#181C23',
  neuSurfacePressed: '#111419',
  neuSurfaceSelected: '#122233',
  neuHighlight: '#252B36',
  neuShadowDark: '#05070A',
  neuInsetShadow: '#040608',
  neuInsetHighlight: '#232933',
  neuTrackBg: '#11151B',
  neuDisabledBg: '#14171C',
  neuDisabledText: '#555E68',
  focusRing: '#60A5FA',
};

export const highContrastLightColors: ThemeColors = {
  ...lightColors,
  border: '#94A3B8',
  borderSubtle: '#CBD5E1',
  textSecondary: '#334155',
  textMuted: '#475569',
  accent: '#0B6BCB',
  neuHighlight: '#FFFFFF',
  neuShadowDark: '#94A3B8',
  focusRing: '#000000',
};

export const highContrastDarkColors: ThemeColors = {
  ...darkColors,
  border: '#64748B',
  borderSubtle: '#475569',
  textPrimary: '#FFFFFF',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  accent: '#38BDF8',
  neuHighlight: '#334155',
  neuShadowDark: '#000000',
  focusRing: '#FFFFFF',
};
