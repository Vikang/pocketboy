import { useDeviceStore } from '../stores/useDeviceStore';

// Safe require — if expo-haptics native module isn't available, haptics
// are silently disabled instead of crashing the app.
let Haptics: any = null;
try {
  Haptics = require('expo-haptics');
} catch {
  // expo-haptics not available in this runtime
}

export function useHaptics() {
  const hapticsEnabled = useDeviceStore((s) => s.settings.hapticsEnabled);

  const light = () => {
    if (hapticsEnabled && Haptics) {
      try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
    }
  };

  const medium = () => {
    if (hapticsEnabled && Haptics) {
      try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } catch {}
    }
  };

  const heavy = () => {
    if (hapticsEnabled && Haptics) {
      try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy); } catch {}
    }
  };

  const success = () => {
    if (hapticsEnabled && Haptics) {
      try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } catch {}
    }
  };

  const error = () => {
    if (hapticsEnabled && Haptics) {
      try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); } catch {}
    }
  };

  return { light, medium, heavy, success, error };
}
