/**
 * Centralised temporary brand configuration.
 * Replace values here (and assets in assets/branding/) during the final branding phase
 * without touching database schemas, API services, or feature logic.
 */
export const brandConfig = {
  appName: 'Teetar',
  wordmarkText: 'teetar',
  wordmarkTagline: 'You control the feed',
  neumorphismEnabledByDefault: true,
  hapticsEnabledByDefault: true,
} as const;
