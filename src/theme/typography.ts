import { TextStyle } from 'react-native';

export const typography = {
  fontFamily: {
    regular: undefined,
    medium: undefined,
    bold: undefined,
  },
  size: {
    xs: 12,
    sm: 13,
    base: 15,
    md: 16,
    lg: 18,
    xl: 21,
    '2xl': 26,
  },
  lineHeight: {
    xs: 16,
    sm: 18,
    base: 21,
    md: 22,
    lg: 24,
    xl: 28,
    '2xl': 32,
  },
  weight: {
    regular: '400' as TextStyle['fontWeight'],
    medium: '500' as TextStyle['fontWeight'],
    semibold: '600' as TextStyle['fontWeight'],
    bold: '700' as TextStyle['fontWeight'],
    extrabold: '800' as TextStyle['fontWeight'],
  },
};
