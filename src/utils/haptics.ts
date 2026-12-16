import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

export type HapticIntent = 'tap' | 'toggle' | 'sliderTick' | 'success' | 'warning' | 'error';

export async function triggerHaptic(intent: HapticIntent, enabled: boolean): Promise<void> {
  if (!enabled || Platform.OS === 'web') {
    return;
  }

  try {
    switch (intent) {
      case 'tap':
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        break;
      case 'toggle':
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        break;
      case 'sliderTick':
        await Haptics.selectionAsync();
        break;
      case 'success':
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        break;
      case 'warning':
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        break;
      case 'error':
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        break;
    }
  } catch {
    // Gracefully ignore on simulators or devices without haptic engines
  }
}
