import teetarLogo from '../../assets/logos/teetar-logo.png';

/**
 * Centralised brand configuration.
 * Replace values here (and assets in assets/branding/ or assets/logos/)
 * without touching database schemas, API services, or feature logic.
 */
export const brandConfig = {
  appName: 'Teetar',
  wordmarkText: 'teetar',
  wordmarkTagline: 'You control the feed',
  logoAsset: teetarLogo,
  neumorphismEnabledByDefault: true,
  hapticsEnabledByDefault: true,
} as const;
