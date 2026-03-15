# AGENTS.md — PocketBoy

## Project Overview
PocketBoy is a Game Boy-inspired handheld console emulator UI built with Expo + React Native. It's a playable "device shell" with a power switch, boot animation, cartridge menu, and 3 original mini-games. Offline-only, no auth, works instantly.

## Tech Stack
- **Framework:** Expo 55 (managed workflow) + React Native 0.83
- **Language:** TypeScript 5.9 (strict mode)
- **State:** Zustand 5
- **Animations:** React Native Reanimated 4.2 + Gesture Handler 2.30
- **Sound:** expo-av 16 (wrapped in resilient try/catch — see SoundManager)
- **Haptics:** expo-haptics 55
- **Storage:** @react-native-async-storage/async-storage 2.2
- **Navigation:** React Navigation 7 (Stack)
- **Rendering:** Pure RN Views for grid-based games (no Skia)
- **Font:** System monospace (pixel aesthetic)

## Commands
- `npx expo start` — Start dev server
- `npx expo start --ios` — Launch iOS simulator
- `npx expo start --web` — Web preview
- `npx expo install <pkg>` — Install with Expo version pinning

## Project Structure
```
src/
├── components/         # Device shell UI pieces
│   ├── DeviceShell.tsx     # Main container — bezel, screen, controls
│   ├── Dpad.tsx            # D-pad with Up/Down/Left/Right
│   ├── ActionButtons.tsx   # A/B buttons (magenta, press animation)
│   ├── StartSelectButtons.tsx
│   ├── BatteryLED.tsx      # LED indicator (red/green/yellow)
│   ├── PowerSwitch.tsx     # Toggle — triggers boot/shutdown
│   ├── ScanlineOverlay.tsx # LCD scanline effect
│   ├── SpeakerGrill.tsx    # Cosmetic speaker grill
│   └── PixelText.tsx       # Monospace pixel text component
├── constants/
│   ├── theme.ts        # Design tokens — COLORS, SCREEN, GRID, TIMING
│   ├── types.ts        # All TypeScript types/interfaces
│   └── games.ts        # Game registry (id, title, description)
├── games/
│   ├── block-drop/
│   │   └── BlockDropGame.tsx   # Falling-block puzzle (10×18 grid)
│   ├── snake-byte/
│   │   └── SnakeByteGame.tsx   # Grid snake + power pellets
│   └── space-pebbles/
│       └── SpacePebblesGame.tsx # Space shooter/dodger
├── hooks/
│   ├── useGameLoop.ts  # setInterval game loop (variable FPS)
│   ├── useHaptics.ts   # Haptic feedback (light/medium/success)
│   ├── useInput.ts     # Subscribe to InputManager events
│   └── useStorage.ts   # AsyncStorage for scores/settings
├── screens/
│   ├── BootScreen.tsx  # "POCKETBOY" logo + scanlines + chime
│   ├── MenuScreen.tsx  # Cartridge selector (D-pad navigate, A to select)
│   └── GameScreen.tsx  # Active game wrapper
├── stores/
│   └── useDeviceStore.ts  # Zustand — device mode, game state, scores, settings
└── utils/
    ├── InputManager.ts    # Pub/sub for button inputs (singleton)
    ├── SoundManager.ts    # Audio preloading + playback (resilient to missing native modules)
    └── StorageManager.ts  # AsyncStorage wrapper for high scores + settings
```

## Architecture Patterns

### Device Modes (state machine)
`off` → `booting` → `menu` → `game` — managed by `useDeviceStore.mode`

### Input System
Buttons emit via `InputManager` (pub/sub singleton). Games and screens subscribe with `useInput` hook. This decouples physical controls from game logic.
- D-pad → `InputManager.emitDpad(direction)`
- A/B/Start/Select → `InputManager.emitButton(button)`

### Game Loop
`useGameLoop(callback, fps)` — uses `setInterval`. Games control their own tick rate (Block Drop speeds up per level, Snake speeds up per 30 points).

### Sound System
`SoundManager` wraps expo-av with try/catch resilience. If native module is unavailable (Expo Go limitations), sounds silently fail. Never crash on missing audio.

### State Flow
All shared state lives in Zustand (`useDeviceStore`). Games read/write score, gameState, highScores. Settings persist to AsyncStorage via `StorageManager`.

## Code Style
- Functional components with hooks only
- Named exports (no default exports)
- Files: PascalCase for components, camelCase for hooks/utils
- Types in `constants/types.ts` — import from there, don't redeclare
- Design tokens in `constants/theme.ts` — use `COLORS`, `SCREEN`, `GRID`, never hardcode colors
- All game rendering via pure RN `<View>` grids — no canvas, no Skia

## Visual Design
- Warm gray/beige plastic body (`COLORS.bodyOuter`)
- Green monochrome LCD screen (`COLORS.screenBg` / `COLORS.monoGreen`)
- Scanline overlay on screen area
- D-pad: dark charcoal, beveled edges
- A/B: magenta with press depth animation
- Battery LED: red (off), green (on), yellow (low)
- All text: monospace pixel font via `PixelText` component

## Boundaries (DO NOT)
- Never use copyrighted game names (no "Tetris", "Pokémon", "Mario")
- Never add authentication or onboarding
- Never use Skia or canvas — pure RN Views for all rendering
- Never throw on missing native modules — always wrap in try/catch
- Never hardcode colors — use `COLORS` from theme.ts
- Never modify the InputManager pub/sub pattern — all input flows through it
- Never add external image assets for the device shell — it's all CSS/Views

## Adding a New Game
1. Create `src/games/your-game/YourGame.tsx`
2. Subscribe to input via `useInput` hook
3. Use `useGameLoop` for tick-based logic
4. Read/write state via `useDeviceStore` (score, gameState)
5. Register in `src/constants/games.ts`
6. Grid-based games: render array of `<View>` cells styled from theme

## Known Issues
- expo-av may not work in Expo Go without dev client — SoundManager handles this gracefully
- Haptics unavailable on web — useHaptics silently no-ops
