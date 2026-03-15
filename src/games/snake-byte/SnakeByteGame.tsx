import React, { useState, useCallback, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import { PixelText } from '../../components/PixelText';
import { COLORS, SCREEN } from '../../constants/theme';
import { useInput } from '../../hooks/useInput';
import { useGameLoop } from '../../hooks/useGameLoop';
import { useHaptics } from '../../hooks/useHaptics';
import { useDeviceStore } from '../../stores/useDeviceStore';
import { InputAction, GameState, Direction, Position } from '../../constants/types';

const COLS = 20;
const ROWS = 18;
const CELL = 13;

function randomPosition(exclude: Position[]): Position {
  let pos: Position;
  do {
    pos = {
      x: Math.floor(Math.random() * COLS),
      y: Math.floor(Math.random() * ROWS),
    };
  } while (exclude.some((p) => p.x === pos.x && p.y === pos.y));
  return pos;
}

export const SnakeByteGame: React.FC = () => {
  const [gameState, setLocalGameState] = useState<GameState>('ready');
  const setDeviceGameState = useDeviceStore((s) => s.setGameState);
  const score = useDeviceStore((s) => s.score);
  const setScore = useDeviceStore((s) => s.setScore);
  const addScore = useDeviceStore((s) => s.addScore);
  const setHighScore = useDeviceStore((s) => s.setHighScore);
  const highScore = useDeviceStore((s) => s.highScores['snake-byte']);
  const haptics = useHaptics();

  const initialSnake: Position[] = [
    { x: 10, y: 9 },
    { x: 9, y: 9 },
    { x: 8, y: 9 },
  ];

  const [snake, setSnake] = useState<Position[]>(initialSnake);
  const [food, setFood] = useState<Position>({ x: 15, y: 9 });
  const [powerPellet, setPowerPellet] = useState<Position | null>(null);
  const [direction, setDirection] = useState<Direction>('right');
  const [speed, setSpeed] = useState(6);

  const snakeRef = useRef(snake);
  const foodRef = useRef(food);
  const powerRef = useRef(powerPellet);
  const dirRef = useRef(direction);
  const gameStateRef = useRef(gameState);
  const scoreRef = useRef(score);

  snakeRef.current = snake;
  foodRef.current = food;
  powerRef.current = powerPellet;
  dirRef.current = direction;
  gameStateRef.current = gameState;
  scoreRef.current = score;

  const startGame = useCallback(() => {
    const initSnake = [
      { x: 10, y: 9 },
      { x: 9, y: 9 },
      { x: 8, y: 9 },
    ];
    setSnake(initSnake);
    setFood(randomPosition(initSnake));
    setPowerPellet(null);
    setDirection('right');
    setScore(0);
    setSpeed(6);
    setLocalGameState('playing');
    setDeviceGameState('playing');
  }, []);

  const gameOver = useCallback(() => {
    setLocalGameState('gameover');
    setDeviceGameState('gameover');
    haptics.error();
    if (scoreRef.current > highScore) {
      setHighScore('snake-byte', scoreRef.current);
      haptics.success();
    }
  }, [highScore]);

  const tick = useCallback(() => {
    if (gameStateRef.current !== 'playing') return;

    const s = snakeRef.current;
    const d = dirRef.current;
    const head = s[0];

    let nx = head.x;
    let ny = head.y;

    switch (d) {
      case 'up': ny--; break;
      case 'down': ny++; break;
      case 'left': nx--; break;
      case 'right': nx++; break;
    }

    // Wall collision
    if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) {
      gameOver();
      return;
    }

    // Self collision
    if (s.some((seg) => seg.x === nx && seg.y === ny)) {
      gameOver();
      return;
    }

    const newHead = { x: nx, y: ny };
    const newSnake = [newHead, ...s];

    // Food check
    if (nx === foodRef.current.x && ny === foodRef.current.y) {
      addScore(10);
      haptics.light();
      const newFood = randomPosition(newSnake);
      setFood(newFood);

      // Spawn power pellet every 50 points
      if ((scoreRef.current + 10) % 50 === 0 && !powerRef.current) {
        setPowerPellet(randomPosition([...newSnake, newFood]));
      }

      // Speed up
      if ((scoreRef.current + 10) % 30 === 0) {
        setSpeed((sp) => Math.min(sp + 1, 15));
      }
    } else if (
      powerRef.current &&
      nx === powerRef.current.x &&
      ny === powerRef.current.y
    ) {
      addScore(50);
      haptics.medium();
      setPowerPellet(null);
    } else {
      newSnake.pop();
    }

    setSnake(newSnake);
  }, [gameOver]);

  useGameLoop(tick, gameState === 'playing', speed);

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
        const d = dirRef.current;
        const nd = action.direction;
        // Prevent reversing
        if (
          (d === 'up' && nd === 'down') ||
          (d === 'down' && nd === 'up') ||
          (d === 'left' && nd === 'right') ||
          (d === 'right' && nd === 'left')
        ) {
          return;
        }
        setDirection(nd);
      }
    },
    [startGame]
  );

  useInput(handleInput);

  // Build grid
  const grid: number[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(0));

  if (gameState === 'playing' || gameState === 'paused') {
    // Snake body
    snake.forEach((seg, i) => {
      if (seg.y >= 0 && seg.y < ROWS && seg.x >= 0 && seg.x < COLS) {
        grid[seg.y][seg.x] = i === 0 ? 2 : 1; // 2 = head
      }
    });

    // Food
    if (food.y >= 0 && food.y < ROWS && food.x >= 0 && food.x < COLS) {
      grid[food.y][food.x] = 3;
    }

    // Power pellet
    if (powerPellet) {
      grid[powerPellet.y][powerPellet.x] = 4;
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.hud}>
        <PixelText size={8}>SCORE:{String(score).padStart(6, '0')}</PixelText>
        <PixelText size={8}>{`LEN:${snake.length}`}</PixelText>
      </View>

      <View style={styles.board}>
        {grid.map((row, ri) => (
          <View key={ri} style={styles.row}>
            {row.map((cell, ci) => (
              <View
                key={ci}
                style={[
                  styles.cell,
                  cell === 1 && styles.snakeBody,
                  cell === 2 && styles.snakeHead,
                  cell === 3 && styles.food,
                  cell === 4 && styles.powerPellet,
                  cell === 0 && styles.empty,
                ]}
              />
            ))}
          </View>
        ))}
      </View>

      {gameState === 'ready' && (
        <View style={styles.overlay}>
          <PixelText size={16} align="center">SNAKE BYTE</PixelText>
          <PixelText size={9} align="center" style={styles.overlaySubtext}>
            Press A to start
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
  snakeBody: {
    backgroundColor: COLORS.screenPixelOn,
  },
  snakeHead: {
    backgroundColor: COLORS.screenPixelOn,
    borderWidth: 1,
    borderColor: COLORS.screenBg,
  },
  food: {
    backgroundColor: COLORS.screenPixelOn,
    borderRadius: 2,
    margin: 2,
  },
  powerPellet: {
    backgroundColor: COLORS.screenPixelOn,
    borderRadius: CELL / 2,
    borderWidth: 2,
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
