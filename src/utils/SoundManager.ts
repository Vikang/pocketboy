import { SoundName } from '../constants/types';

// Use require() inside try/catch so the app doesn't crash if the native
// module (ExponentAV) isn't available in the current runtime (e.g. Expo Go
// on certain devices or SDK mismatches).
let Audio: any = null;
try {
  Audio = require('expo-av').Audio;
} catch {
  // expo-av native module not available — sound will be silently disabled
}

class SoundManagerClass {
  private sounds: Map<string, any> = new Map();
  private enabled: boolean = true;
  private available: boolean = false;

  async initialize() {
    if (!Audio) return;
    try {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
      });
      this.available = true;
    } catch {
      this.available = false;
    }
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  async play(name: SoundName) {
    if (!this.enabled || !this.available) return;
    try {
      const { sound } = await Audio.Sound.createAsync(
        { uri: '' }, // placeholder - no actual audio file
        { shouldPlay: false }
      );
      await sound.unloadAsync();
    } catch {
      // Silent fallback - haptics provide the feedback
    }
  }

  async cleanup() {
    for (const [, sound] of this.sounds) {
      try {
        await sound.unloadAsync();
      } catch {
        // ignore cleanup errors
      }
    }
    this.sounds.clear();
  }
}

export const SoundManager = new SoundManagerClass();
