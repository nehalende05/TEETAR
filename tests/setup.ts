/* eslint-disable @typescript-eslint/no-require-imports */
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
  removeItem: jest.fn(async () => undefined),
}));

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(async () => undefined),
  notificationAsync: jest.fn(async () => undefined),
  selectionAsync: jest.fn(async () => undefined),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async () => null),
  setItemAsync: jest.fn(async () => undefined),
  deleteItemAsync: jest.fn(async () => undefined),
}));

jest.mock('react-native-reanimated', () => {
  const { View, Text, ScrollView, Image } = require('react-native');
  return {
    __esModule: true,
    default: {
      View,
      Text,
      ScrollView,
      Image,
      createAnimatedComponent: (Comp: unknown) => Comp,
    },
    useSharedValue: (init: unknown) => {
      let val = init;
      return {
        get value() {
          return val;
        },
        set value(next: unknown) {
          val = next;
        },
        get: () => val,
        set: (next: unknown) => {
          val = typeof next === 'function' ? next(val) : next;
        },
      };
    },
    useAnimatedStyle: (fn: () => Record<string, unknown>) => fn(),
    withTiming: (toValue: unknown) => toValue,
    withSpring: (toValue: unknown) => toValue,
    runOnJS: (fn: (...args: unknown[]) => unknown) => fn,
    Easing: {
      out: (fn: unknown) => fn,
      cubic: (t: number) => t,
    },
    interpolate: (value: number, input: number[], output: number[]) => {
      if (input.length < 2 || output.length < 2) return output[0] ?? value;
      const ratio = (value - input[0]) / (input[1] - input[0] || 1);
      return output[0] + ratio * (output[1] - output[0]);
    },
  };
});

jest.mock('react-native-gesture-handler', () => {
  const { View } = require('react-native');
  const chainable = () => {
    const obj: Record<string, unknown> = {};
    for (const method of ['enabled', 'onBegin', 'onUpdate', 'onEnd']) {
      obj[method] = () => obj;
    }
    return obj;
  };
  return {
    GestureHandlerRootView: View,
    GestureDetector: ({ children }: { children: unknown }) => children,
    Gesture: {
      Pan: chainable,
    },
  };
});

jest.mock('lucide-react-native', () => {
  return new Proxy(
    {},
    {
      get: (_target, prop) => {
        if (prop === '__esModule') return true;
        return () => null;
      },
    }
  );
});
