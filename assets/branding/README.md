# Teetar Temporary Brand Identity

This directory is reserved for Teetar's final brand assets (logo, wordmark, app icon, custom fonts, and brand illustrations).

During the initial functional build phase:
- A simple text-based `teetar` wordmark is used (`src/theme/brand.ts`).
- Neutral light and dark palettes with restrained temporary accents are centralised in `src/theme/colors.ts`.
- Neumorphic control elevation, shadows, and animations are centralised in `src/theme/shadows.ts`, `src/theme/animations.ts`, and `src/theme/tokens.ts`.

To replace the visual identity globally later, update `src/theme/*` and drop final assets into `assets/branding/` and `assets/logos/` without modifying database schemas, API services, or feature logic.
