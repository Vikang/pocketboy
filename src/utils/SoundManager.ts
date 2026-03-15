import { Audio } from 'expo-av';
import { SoundName } from '../constants/types';

// Generate simple beep sounds programmatically isn't directly possible with expo-av,
// so we'll use silence as placeholder and rely on haptics for feedback.
// In production, replace these with actual .wav files.

class SoundManagerClass {
  private sounds: Map<SoundName, Audio.Sound> = new Map();
  private enabled: boolean = true;

  async initialize() {
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
    });
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  async play(name: SoundName) {
    if (!this.enabled) return;
    // Programmatic sound generation using expo-av
    // Since we can't generate waveforms directly, we use short system-compatible approach
    try {
      const { sound } = await Audio.Sound.createAsync(
        { uri: '' }, // placeholder - no actual audio file
        { shouldPlay: false }
      );
      // In a real app, you'd load actual sound files here
      // For now, haptics provide the feedback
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
