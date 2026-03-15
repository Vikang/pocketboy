import { create } from 'zustand';
import { DeviceMode, GameId, GameState, Settings } from '../constants/types';

interface DeviceStore {
  // Device state
  mode: DeviceMode;
  setMode: (mode: DeviceMode) => void;

  // Current game
  currentGame: GameId | null;
  setCurrentGame: (game: GameId | null) => void;

  // Game state
  gameState: GameState;
  setGameState: (state: GameState) => void;

  // Score
  score: number;
  setScore: (score: number) => void;
  addScore: (points: number) => void;

  // Settings
  settings: Settings;
  updateSettings: (partial: Partial<Settings>) => void;

  // High scores
  highScores: Record<GameId, number>;
  setHighScore: (gameId: GameId, score: number) => void;

  // Menu selection
  menuIndex: number;
  setMenuIndex: (index: number) => void;

  // Power toggle
  togglePower: () => void;

  // Reset game
  resetGame: () => void;
}

export const useDeviceStore = create<DeviceStore>((set, get) => ({
  mode: 'off',
  setMode: (mode) => set({ mode }),

  currentGame: null,
  setCurrentGame: (game) => set({ currentGame: game }),

  gameState: 'ready',
  setGameState: (state) => set({ gameState: state }),

  score: 0,
  setScore: (score) => set({ score }),
  addScore: (points) => set((s) => ({ score: s.score + points })),

  settings: {
    soundEnabled: true,
    hapticsEnabled: true,
    greenMode: true,
    lastPlayedGame: null,
  },
  updateSettings: (partial) =>
    set((s) => ({ settings: { ...s.settings, ...partial } })),

  highScores: {
    'block-drop': 0,
    'snake-byte': 0,
    'space-pebbles': 0,
  },
  setHighScore: (gameId, score) =>
    set((s) => ({
      highScores: { ...s.highScores, [gameId]: Math.max(s.highScores[gameId], score) },
    })),

  menuIndex: 0,
  setMenuIndex: (index) => set({ menuIndex: index }),

  togglePower: () => {
    const { mode } = get();
    if (mode === 'off') {
      set({ mode: 'booting' });
    } else {
      set({
        mode: 'off',
        currentGame: null,
        gameState: 'ready',
        score: 0,
      });
    }
  },

  resetGame: () => set({ gameState: 'ready', score: 0 }),
}));
