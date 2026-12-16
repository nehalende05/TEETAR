import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import {
  NeumorphicButton,
  NeumorphicChip,
  NeumorphicSearchInput,
  NeumorphicToggle,
} from '@/components/neumorphic';
import { ThemeProvider } from '@/theme/ThemeProvider';

const renderWithTheme = (node: React.ReactNode) =>
  render(
    <ThemeProvider
      displaySettings={{
        appearance: 'light',
        highContrast: false,
        reducedMotionOverride: true,
        neumorphismEnabled: true,
        hapticsEnabled: false,
        videoAutoplay: false,
      }}
    >
      {node}
    </ThemeProvider>
  );

describe('Neumorphic Component Library', () => {
  test('NeumorphicButton handles press and disabled states', async () => {
    const onPress = jest.fn();
    const { getByRole, rerender } = await renderWithTheme(
      <NeumorphicButton label="Follow" onPress={onPress} />
    );

    await fireEvent.press(getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);

    await rerender(
      <ThemeProvider
        displaySettings={{
          appearance: 'light',
          highContrast: false,
          reducedMotionOverride: true,
          neumorphismEnabled: true,
          hapticsEnabled: false,
          videoAutoplay: false,
        }}
      >
        <NeumorphicButton label="Follow" disabled onPress={onPress} />
      </ThemeProvider>
    );
    await fireEvent.press(getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('NeumorphicToggle announces switch state and toggles', async () => {
    const onValueChange = jest.fn();
    const { getAllByRole } = await renderWithTheme(
      <NeumorphicToggle label="Chronological" value={false} onValueChange={onValueChange} />
    );

    const switches = getAllByRole('switch');
    expect(switches[0].props.accessibilityState.checked).toBe(false);
    await fireEvent.press(switches[0]);
    expect(onValueChange).toHaveBeenCalledWith(true);
  });

  test('NeumorphicChip reflects selected state and NeumorphicSearchInput updates text', async () => {
    const onPress = jest.fn();
    const onChangeText = jest.fn();
    const { getByRole, getByLabelText } = await renderWithTheme(
      <>
        <NeumorphicChip label="Design" selected onPress={onPress} />
        <NeumorphicSearchInput value="" onChangeText={onChangeText} />
      </>
    );

    expect(getByRole('button').props.accessibilityState.selected).toBe(true);
    await fireEvent.changeText(getByLabelText('Search input'), 'teetar');
    expect(onChangeText).toHaveBeenCalledWith('teetar');
  });
});
