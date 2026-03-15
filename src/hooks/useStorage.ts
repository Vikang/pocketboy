import { useEffect } from 'react';
import { StorageManager } from '../utils/StorageManager';
import { useDeviceStore } from '../stores/useDeviceStore';

export function useStorage() {
  const settings = useDeviceStore((s) => s.settings);
  const highScores = useDeviceStore((s) => s.highScores);
  const updateSettings = useDeviceStore((s) => s.updateSettings);

  // Load on mount
  useEffect(() => {
    (async () => {
      const savedSettings = await StorageManager.loadSettings();
      if (savedSettings) {
        updateSettings(savedSettings);
      }
      const savedScores = await StorageManager.loadHighScores();
      useDeviceStore.setState({ highScores: savedScores });
    })();
  }, []);

  // Save settings when they change
  useEffect(() => {
    StorageManager.saveSettings(settings);
  }, [settings]);

  // Save high scores when they change
  useEffect(() => {
    StorageManager.saveHighScores(highScores);
  }, [highScores]);
}
