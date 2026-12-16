import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import { NeumorphicElevation } from '@/theme/shadows';

export type NeumorphicSize = 'sm' | 'md' | 'lg';

export interface BaseNeumorphicProps {
  size?: NeumorphicSize;
  elevation?: NeumorphicElevation;
  borderRadius?: number;
  surfaceColor?: string;
  selected?: boolean;
  disabled?: boolean;
  loading?: boolean;
  animatePress?: boolean;
  haptics?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export interface NeumorphicIconRenderProps {
  color: string;
  size: number;
}

export type NeumorphicIconProp =
  | React.ReactNode
  | ((props: NeumorphicIconRenderProps) => React.ReactNode);
