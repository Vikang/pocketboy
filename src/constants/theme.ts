// PocketBoy Design Tokens
export const COLORS = {
  // Device body
  bodyOuter: '#C8BEB4',
  bodyInner: '#B8AEA4',
  bodyDark: '#9E9488',
  bodyShadow: '#8A8078',
  bodyHighlight: '#D8CEC4',

  // Screen
  screenBezel: '#5A5248',
  screenBg: '#8B956A',       // Classic green LCD
  screenBgLight: '#9BAA72',
  screenPixelOn: '#2D3320',  // Dark pixel
  screenPixelOff: '#8B956A', // Same as bg (pixel off)

  // Monochrome mode (original green)
  monoGreen: '#9BAA72',
  monoGreenDark: '#2D3320',

  // Controls
  dpadColor: '#3A3A3A',
  dpadShadow: '#2A2A2A',
  dpadHighlight: '#4A4A4A',

  buttonA: '#C83264',        // Magenta
  buttonB: '#C83264',
  buttonAPressed: '#A02850',
  buttonBPressed: '#A02850',

  startSelect: '#6A6A6A',
  startSelectText: '#AAAAAA',

  // LED
  ledOff: '#4A4A3A',
  ledRed: '#FF3333',
  ledGreen: '#33FF33',
  ledYellow: '#FFCC00',

  // Text
  textLabel: '#444444',
  textLight: '#999999',
  textDark: '#222222',
  white: '#FFFFFF',
  black: '#000000',

  // Speaker
  speakerGrill: '#7A7068',
  speakerSlot: '#5A5248',
} as const;

export const SCREEN = {
  width: 280,
  height: 260,
} as const;

export const GRID = {
  cellSize: 12,
} as const;

export const FONTS = {
  pixel: 'monospace',
} as const;

export const TIMING = {
  bootDuration: 2500,
  menuTransition: 150,
  scanlineSpeed: 3000,
} as const;
