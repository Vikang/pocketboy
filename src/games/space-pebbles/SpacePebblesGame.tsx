import React, { useState, useCallback, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import { PixelText } from '../../components/PixelText';
import { COLORS, SCREEN } from '../../constants/theme';
import { useInput } from '../../hooks/useInput';
import { useGameLoop } from '../../hooks/useGameLoop';
import { useHaptics } from '../../hooks/useHaptics';
import { useDeviceStore } from '../../stores/useDeviceStore';
import { InputAction, GameState, Position } from '../../constants/types';

const COLS = 20;
const ROWS = 18;
const CELL = 13;

interface Bullet extends Position {}
interface Asteroid {
  x: number;
  y: number;
  size: 1 | 2; // 1 = small, 2 = large
}

export const SpacePebblesGame: React.FC = () => {
  const [gameState, setLocalGameState] = useState<GameState>('ready');
  const setDeviceGameState = useDeviceStore((s) => s.setGameState);
  const score = useDeviceStore((s) => s.score);
  const setScore = useDeviceStore((s) => s.setScore);
  const addScore = useDeviceStore((s) => s.addScore);
  const setHighScore = useDeviceStore((s) => s.setHighScore);
  const highScore = useDeviceStore((s) => s.highScores['space-pebbles']);
  const haptics = useHaptics();

  const [shipX, setShipX] = useState(Math.floor(COLS / 2));
  const [bullets, setBullets] = useState<Bullet[]>([]);
  const [asteroids, setAsteroids] = useState<Asteroid[]>([]);
  const [lives, setLives] = useState(3);
  const [tickCount, setTickCount] = useState(0);

  const shipRef = useRef(shipX);
  const bulletsRef = useRef(bullets);
  const asteroidsRef = useRef(asteroids);
  const gameStateRef = useRef(gameState);
  const livesRef = useRef(lives);
  const scoreRef = useRef(score);
  const tickRef = useRef(tickCount);

  shipRef.current = shipX;
  bulletsRef.current = bullets;
  asteroidsRef.current = asteroids;
  gameStateRef.current = gameState;
  livesRef.current = lives;
  scoreRef.current = score;
  tickRef.current = tickCount;

  const startGame = useCallback(() => {
    setShipX(Math.floor(COLS / 2));
    setBullets([]);
    setAsteroids([]);
    setLives(3);
    setScore(0);
    setTickCount(0);
    setLocalGameState('playing');
    setDeviceGameState('playing');
  }, []);

  const gameOver = useCallback(() => {
    setLocalGameState('gameover');
    setDeviceGameState('gameover');
    haptics.error();
    if (scoreRef.current > highScore) {
      setHighScore('space-pebbles', scoreRef.current);
      haptics.success();
    }
  }, [highScore]);

  const shoot = useCallback(() => {
    if (gameStateRef.current !== 'playing') return;
    setBullets((prev) => [...prev, { x: shipRef.current, y: ROWS - 3 }]);
    haptics.light();
  }, []);

  const tick = useCallback(() => {
    if (gameStateRef.current !== 'playing') return;

    const newTick = tickRef.current + 1;
    setTickCount(newTick);

    // Move bullets up
    let newBullets = bulletsRef.current
      .map((b) => ({ ...b, y: b.y - 1 }))
      .filter((b) => b.y >= 0);

    // Move asteroids down (every other tick for large, every tick for small)
    let newAsteroids = asteroidsRef.current
      .map((a) => ({
        ...a,
        y: a.size === 1 ? a.y + 1 : newTick % 2 === 0 ? a.y + 1 : a.y,
      }))
      .filter((a) => a.y < ROWS + 2);

    // Spawn asteroids
    const spawnRate = Math.max(3, 8 - Math.floor(scoreRef.current / 100));
    if (newTick % spawnRate === 0) {
      const ax = Math.floor(Math.random() * COLS);
      const size: 1 | 2 = Math.random() > 0.6 ? 2 : 1;
      newAsteroids.push({ x: ax, y: -1, size });
    }

    // Collision: bullets vs asteroids
    const hitBullets = new Set<number>();
    const hitAsteroids = new Set<number>();

    newBullets.forEach((bullet, bi) => {
      newAsteroids.forEach((asteroid, ai) => {
        if (hitAsteroids.has(ai)) return;
        const hit =
          asteroid.size === 2
            ? (bullet.x === asteroid.x || bullet.x === asteroid.x + 1) &&
              (bullet.y === asteroid.y || bullet.y === asteroid.y + 1)
            : bullet.x === asteroid.x && bullet.y === asteroid.y;
        if (hit) {
          hitBullets.add(bi);
          hitAsteroids.add(ai);
          addScore(asteroid.size === 2 ? 20 : 10);
        }
      });
    });

    newBullets = newBullets.filter((_, i) => !hitBullets.has(i));
    const survivingAsteroids: Asteroid[] = [];
    newAsteroids.forEach((a, i) => {
      if (hitAsteroids.has(i)) {
        // Large asteroids split into small ones
        if (a.size === 2) {
          survivingAsteroids.push({ x: a.x, y: a.y, size: 1 });
          survivingAsteroids.push({ x: a.x + 1, y: a.y, size: 1 });
        }
      } else {
        survivingAsteroids.push(a);
      }
    });

    // Collision: ship vs asteroids
    const shipY = ROWS - 2;
    const shipHit = survivingAsteroids.some((a) => {
      if (a.size === 2) {
        return (
          (a.x === shipRef.current || a.x + 1 === shipRef.current) &&
          (a.y === shipY || a.y + 1 === shipY)
        );
      }
      return a.x === shipRef.current && a.y === shipY;
    });

    if (shipHit) {
      haptics.heavy();
      const newLives = livesRef.current - 1;
      setLives(newLives);
      // Remove asteroids near ship
      const filtered = survivingAsteroids.filter(
        (a) => Math.abs(a.y - shipY) > 3
      );
      if (newLives <= 0) {
        setBullets(newBullets);
        setAsteroids(filtered);
        gameOver();
        return;
      }
      setAsteroids(filtered);
    } else {
      setAsteroids(survivingAsteroids);
    }

    setBullets(newBullets);
  }, [gameOver]);

  useGameLoop(tick, gameState === 'playing', 10);

  const handleInput = useCallback(
    (action: InputAction) => {
      if (gameStateRef.current === 'ready' || gameStateRef.current === 'gameover') {
        if (action.type === 'button' && (action.button === 'a' || action.button === 'start')) {
          startGame();
        }
        return;
      }

      if (gameStateRef.current === 'paused') {
        if (action.type === 'button' && action.button === 'start') {
          setLocalGameState('playing');
          setDeviceGameState('playing');
        }
        return;
      }

      if (action.type === 'button' && action.button === 'start') {
        setLocalGameState('paused');
        setDeviceGameState('paused');
        return;
      }

      if (action.type === 'dpad') {
        if (action.direction === 'left') {
          setShipX((x) => Math.max(0, x - 1));
        } else if (action.direction === 'right') {
          setShipX((x) => Math.min(COLS - 1, x + 1));
        }
      } else if (action.type === 'button' && action.button === 'a') {
        shoot();
      }
    },
    [startGame, shoot]
  );

  useInput(handleInput);

  // Build grid
  const grid: number[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(0));

  if (gameState === 'playing' || gameState === 'paused') {
    // Ship (row ROWS-2, triangle shape)
    const sy = ROWS - 2;
    if (shipX >= 0 && shipX < COLS) grid[sy][shipX] = 1;
    if (shipX - 1 >= 0 && sy + 1 < ROWS) grid[sy + 1][shipX - 1] = 1;
    if (shipX + 1 < COLS && sy + 1 < ROWS) grid[sy + 1][shipX + 1] = 1;
    if (sy - 1 >= 0 && shipX >= 0 && shipX < COLS) grid[sy - 1][shipX] = 1;

    // Bullets
    bullets.forEach((b) => {
      if (b.y >= 0 && b.y < ROWS && b.x >= 0 && b.x < COLS) {
        grid[b.y][b.x] = 2;
      }
    });

    // Asteroids
    asteroids.forEach((a) => {
      if (a.size === 2) {
        // 2x2 block
        for (let dy = 0; dy < 2; dy++) {
          for (let dx = 0; dx < 2; dx++) {
            const ay = a.y + dy;
            const ax = a.x + dx;
            if (ay >= 0 && ay < ROWS && ax >= 0 && ax < COLS) {
              grid[ay][ax] = 3;
            }
          }
        }
      } else {
        if (a.y >= 0 && a.y < ROWS && a.x >= 0 && a.x < COLS) {
          grid[a.y][a.x] = 3;
        }
      }
    });
  }

  return (
    <View style={styles.container}>
      <View style={styles.hud}>
        <PixelText size={8}>SCORE:{String(score).padStart(6, '0')}</PixelText>
        <PixelText size={8}>
          {'♥'.repeat(lives)}
        </PixelText>
      </View>

      <View style={styles.board}>
        {grid.map((row, ri) => (
          <View key={ri} style={styles.row}>
            {row.map((cell, ci) => (
              <View
                key={ci}
                style={[
                  styles.cell,
                  cell === 0 && styles.empty,
                  cell === 1 && styles.ship,
                  cell === 2 && styles.bullet,
                  cell === 3 && styles.asteroid,
                ]}
              />
            ))}
          </View>
        ))}
      </View>

      {gameState === 'ready' && (
        <View style={styles.overlay}>
          <PixelText size={14} align="center">SPACE PEBBLES</PixelText>
          <PixelText size={9} align="center" style={styles.overlaySubtext}>
            Press A to start
          </PixelText>
          <PixelText size={8} align="center" style={styles.overlaySubtext}>
            D-Pad: Move  A: Shoot
          </PixelText>
        </View>
      )}

      {gameState === 'paused' && (
        <View style={styles.overlay}>
          <PixelText size={14} align="center">PAUSED</PixelText>
          <PixelText size={9} align="center" style={styles.overlaySubtext}>
            Press START
          </PixelText>
        </View>
      )}

      {gameState === 'gameover' && (
        <View style={styles.overlay}>
          <PixelText size={14} align="center">GAME OVER</PixelText>
          <PixelText size={10} align="center" style={styles.overlaySubtext}>
            {`Score: ${score}`}
          </PixelText>
          {score > 0 && score >= highScore && (
            <PixelText size={9} align="center" style={styles.overlaySubtext}>
              NEW HIGH SCORE!
            </PixelText>
          )}
          <PixelText size={9} align="center" style={styles.overlaySubtext}>
            Press A to retry
          </PixelText>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.screenBg,
    alignItems: 'center',
    width: SCREEN.width,
    height: SCREEN.height,
  },
  hud: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: COLS * CELL + 2,
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  board: {
    borderWidth: 1,
    borderColor: COLORS.screenPixelOn,
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    width: CELL,
    height: CELL,
  },
  empty: {
    backgroundColor: 'transparent',
  },
  ship: {
    backgroundColor: COLORS.screenPixelOn,
  },
  bullet: {
    backgroundColor: COLORS.screenPixelOn,
    margin: 4,
  },
  asteroid: {
    backgroundColor: COLORS.screenPixelOn,
    borderWidth: 1,
    borderColor: COLORS.screenBg,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(139,149,106,0.92)',
  },
  overlaySubtext: {
    marginTop: 8,
    opacity: 0.8,
  },
});
