import AsyncStorage from '@react-native-async-storage/async-storage';
import { GameId, Settings } from '../constants/types';

const KEYS = {
  highScores: '@pocketboy_highscores',
  settings: '@pocketboy_settings',
} as const;

class StorageManagerClass {
  async loadHighScores(): Promise<Record<GameId, number>> {
    try {
      const data = await AsyncStorage.getItem(KEYS.highScores);
      if (data) return JSON.parse(data);
    } catch {
      // ignore
    }
    return { 'block-drop': 0, 'snake-byte': 0, 'space-pebbles': 0 };
  }

  async saveHighScores(scores: Record<GameId, number>) {
    try {
      await AsyncStorage.setItem(KEYS.highScores, JSON.stringify(scores));
    } catch {
      // ignore
    }
  }

  async loadSettings(): Promise<Settings | null> {
    try {
      const data = await AsyncStorage.getItem(KEYS.settings);
      if (data) return JSON.parse(data);
    } catch {
      // ignore
    }
    return null;
  }

  async saveSettings(settings: Settings) {
    try {
      await AsyncStorage.setItem(KEYS.settings, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }
}

export const StorageManager = new StorageManagerClass();
