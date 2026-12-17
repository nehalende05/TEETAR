import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import { Text } from 'react-native';
import {
  NeumorphicButton,
  NeumorphicChip,
  NeumorphicFAB,
  NeumorphicSearchInput,
  NeumorphicSlider,
  NeumorphicTab,
  NeumorphicToggle,
} from '@/components/neumorphic';
import { ThemeProvider } from '@/theme/ThemeProvider';

const renderWithTheme = (node: React.ReactNode, appearance: 'light' | 'dark' = 'light') =>
  render(
    <ThemeProvider
      displaySettings={{
        appearance,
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
  test('NeumorphicButton handles press, pressIn/pressOut, disabled, and loading states', async () => {
    const onPress = jest.fn();
    const { getByRole, rerender } = await renderWithTheme(
      <NeumorphicButton label="Follow" elevation={3} onPress={onPress} />
    );

    const btn = getByRole('button');
    await fireEvent(btn, 'pressIn');
    await fireEvent(btn, 'pressOut');
    await fireEvent.press(btn);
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
        <NeumorphicButton label="Follow" loading onPress={onPress} />
      </ThemeProvider>
    );
    expect(getByRole('button').props.accessibilityState.busy).toBe(true);
    await fireEvent.press(getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);

    await rerender(
      <ThemeProvider
        displaySettings={{
          appearance: 'dark',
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

  test('NeumorphicChip, NeumorphicTab, NeumorphicFAB, and NeumorphicSearchInput behave correctly', async () => {
    const onPress = jest.fn();
    const onTabPress = jest.fn();
    const onFabPress = jest.fn();
    const onChangeText = jest.fn();
    const { getByRole, getByLabelText } = await renderWithTheme(
      <>
        <NeumorphicChip label="Design" selected onPress={onPress} />
        <NeumorphicTab label="For You" selected onPress={onTabPress} />
        <NeumorphicFAB icon={<Text>+</Text>} onPress={onFabPress} />
        <NeumorphicSearchInput value="" onChangeText={onChangeText} />
      </>,
      'dark'
    );

    expect(getByLabelText('Design').props.accessibilityState.selected).toBe(true);
    expect(getByRole('tab').props.accessibilityState.selected).toBe(true);

    await fireEvent.press(getByLabelText('Create new post'));
    expect(onFabPress).toHaveBeenCalledTimes(1);

    await fireEvent.changeText(getByLabelText('Search input'), 'teetar');
    expect(onChangeText).toHaveBeenCalledWith('teetar');
  });

  test('NeumorphicSlider steps via preset markers and accessibility actions', async () => {
    const onChange = jest.fn();
    const { getByLabelText } = await renderWithTheme(
      <NeumorphicSlider value={25} onChange={onChange} />
    );

    await fireEvent.press(getByLabelText('Set slider to 75 percent'));
    expect(onChange).toHaveBeenCalledWith(75);
  });
});
