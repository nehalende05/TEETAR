import { BoxShadowValue } from 'react-native';
import { darkColors, lightColors } from '@/theme/colors';
import { getNeumorphicShadows, NEUMORPHIC_ELEVATION_METRICS } from '@/theme/shadows';

describe('Neumorphic Shadow & Lighting Tokens', () => {
  test('Level 3 uses multi-layered raised shadows matching upper-left light source', () => {
    const tokens = getNeumorphicShadows(lightColors, false, 3, true);
    const boxShadows = tokens.outerShadow.boxShadow as readonly BoxShadowValue[];

    expect(Array.isArray(boxShadows)).toBe(true);
    expect(boxShadows.length).toBeGreaterThanOrEqual(4);
    // Primary lower-right shadow
    expect(boxShadows[0].offsetX).toBe(NEUMORPHIC_ELEVATION_METRICS[3].primaryOffset);
    expect(boxShadows[0].offsetY).toBe(NEUMORPHIC_ELEVATION_METRICS[3].primaryOffset);
    expect(boxShadows[0].blurRadius).toBe(NEUMORPHIC_ELEVATION_METRICS[3].primaryBlur);
    // Secondary upper-left highlight
    expect(boxShadows[1].offsetX).toBe(NEUMORPHIC_ELEVATION_METRICS[3].highlightOffset);
    expect(boxShadows[1].offsetY).toBe(NEUMORPHIC_ELEVATION_METRICS[3].highlightOffset);
    // Ambient contact shadow
    expect(boxShadows[2].offsetX).toBe(0);
    expect(boxShadows[2].offsetY).toBe(NEUMORPHIC_ELEVATION_METRICS[3].ambientOffsetY);
    // Subtle inner rim highlight
    expect(boxShadows[3].inset).toBe(true);
  });

  test('Pressed and selected states invert into inset shadows and reverse surface shading', () => {
    const darkTokens = getNeumorphicShadows(darkColors, true, 3, true);
    const pressedInset = darkTokens.pressedContainer.boxShadow as readonly BoxShadowValue[];
    const selectedInset = darkTokens.selectedContainer.boxShadow as readonly BoxShadowValue[];

    expect(pressedInset.every((s) => s.inset === true)).toBe(true);
    expect(selectedInset.every((s) => s.inset === true)).toBe(true);

    const raisedGrad = darkTokens.getSurfaceGradient(darkColors.neuSurface, 'raised');
    const pressedGrad = darkTokens.getSurfaceGradient(darkColors.neuSurfacePressed, 'pressed');
    expect(raisedGrad.experimental_backgroundImage).toBeDefined();
    expect(pressedGrad.experimental_backgroundImage).toBeDefined();
  });

  test('Disabling neumorphism globally falls back to flat crisp borders', () => {
    const flatTokens = getNeumorphicShadows(lightColors, false, 3, false);
    expect(flatTokens.outerShadow.boxShadow).toBeUndefined();
    expect(flatTokens.outerShadow.borderColor).toBe(lightColors.border);
  });
});
