export type DeviceMode = 'off' | 'booting' | 'menu' | 'game';

export type GameId = 'block-drop' | 'snake-byte' | 'space-pebbles';

export type GameState = 'ready' | 'playing' | 'paused' | 'gameover';

export type Direction = 'up' | 'down' | 'left' | 'right';

export type ButtonType = 'a' | 'b' | 'start' | 'select';

export type DpadDirection = Direction;

export type InputAction =
  | { type: 'dpad'; direction: Direction }
  | { type: 'button'; button: ButtonType };

export type SoundName =
  | 'power_on'
  | 'power_off'
  | 'menu_move'
  | 'menu_select'
  | 'button_press'
  | 'error_buzz'
  | 'score_jingle'
  | 'game_over';

export interface GameInfo {
  id: GameId;
  title: string;
  description: string;
}

export interface HighScore {
  gameId: GameId;
  score: number;
  date: string;
}

export interface Settings {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  greenMode: boolean;
  lastPlayedGame: GameId | null;
}

// Grid types for games
export interface Position {
  x: number;
  y: number;
}

export interface GridCell {
  filled: boolean;
  color?: string;
}
