import React, { useState, useCallback, useRef, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { PixelText } from '../../components/PixelText';
import { COLORS, SCREEN } from '../../constants/theme';
import { useInput } from '../../hooks/useInput';
import { useGameLoop } from '../../hooks/useGameLoop';
import { useHaptics } from '../../hooks/useHaptics';
import { useDeviceStore } from '../../stores/useDeviceStore';
import { InputAction, GameState } from '../../constants/types';

// Tetromino shapes
const PIECES = [
  // I
  [[1, 1, 1, 1]],
  // O
  [
    [1, 1],
    [1, 1],
  ],
  // T
  [
    [0, 1, 0],
    [1, 1, 1],
  ],
  // S
  [
    [0, 1, 1],
    [1, 1, 0],
  ],
  // Z
  [
    [1, 1, 0],
    [0, 1, 1],
  ],
  // L
  [
    [1, 0],
    [1, 0],
    [1, 1],
  ],
  // J
  [
    [0, 1],
    [0, 1],
    [1, 1],
  ],
];

const COLS = 10;
const ROWS = 18;
const CELL = 13;

type Board = number[][];
type Piece = number[][];

function createBoard(): Board {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

function rotatePiece(piece: Piece): Piece {
  const rows = piece.length;
  const cols = piece[0].length;
  const rotated: Piece = Array.from({ length: cols }, () => Array(rows).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      rotated[c][rows - 1 - r] = piece[r][c];
    }
  }
  return rotated;
}

function canPlace(board: Board, piece: Piece, px: number, py: number): boolean {
  for (let r = 0; r < piece.length; r++) {
    for (let c = 0; c < piece[r].length; c++) {
      if (piece[r][c]) {
        const nx = px + c;
        const ny = py + r;
        if (nx < 0 || nx >= COLS || ny >= ROWS) return false;
        if (ny >= 0 && board[ny][nx]) return false;
      }
    }
  }
  return true;
}

function placePiece(board: Board, piece: Piece, px: number, py: number): Board {
  const newBoard = board.map((row) => [...row]);
  for (let r = 0; r < piece.length; r++) {
    for (let c = 0; c < piece[r].length; c++) {
      if (piece[r][c]) {
        const nx = px + c;
        const ny = py + r;
        if (ny >= 0 && ny < ROWS && nx >= 0 && nx < COLS) {
          newBoard[ny][nx] = 1;
        }
      }
    }
  }
  return newBoard;
}

function clearLines(board: Board): { board: Board; cleared: number } {
  const newBoard = board.filter((row) => row.some((cell) => cell === 0));
  const cleared = ROWS - newBoard.length;
  while (newBoard.length < ROWS) {
    newBoard.unshift(Array(COLS).fill(0));
  }
  return { board: newBoard, cleared };
}

function randomPiece(): Piece {
  return PIECES[Math.floor(Math.random() * PIECES.length)];
}

export const BlockDropGame: React.FC = () => {
  const [gameState, setLocalGameState] = useState<GameState>('ready');
  const setDeviceGameState = useDeviceStore((s) => s.setGameState);
  const score = useDeviceStore((s) => s.score);
  const setScore = useDeviceStore((s) => s.setScore);
  const addScore = useDeviceStore((s) => s.addScore);
  const setHighScore = useDeviceStore((s) => s.setHighScore);
  const highScore = useDeviceStore((s) => s.highScores['block-drop']);
  const haptics = useHaptics();

  const [board, setBoard] = useState<Board>(createBoard);
  const [piece, setPiece] = useState<Piece>(randomPiece);
  const [pieceX, setPieceX] = useState(3);
  const [pieceY, setPieceY] = useState(-1);
  const [level, setLevel] = useState(1);
  const [lines, setLines] = useState(0);

  const boardRef = useRef(board);
  const pieceRef = useRef(piece);
  const pxRef = useRef(pieceX);
  const pyRef = useRef(pieceY);
  const gameStateRef = useRef(gameState);
  const scoreRef = useRef(score);

  boardRef.current = board;
  pieceRef.current = piece;
  pxRef.current = pieceX;
  pyRef.current = pieceY;
  gameStateRef.current = gameState;
  scoreRef.current = score;

  const startGame = useCallback(() => {
    setBoard(createBoard());
    setPiece(randomPiece());
    setPieceX(3);
    setPieceY(-1);
    setScore(0);
    setLevel(1);
    setLines(0);
    setLocalGameState('playing');
    setDeviceGameState('playing');
  }, []);

  const gameOver = useCallback(() => {
    setLocalGameState('gameover');
    setDeviceGameState('gameover');
    haptics.error();
    if (scoreRef.current > highScore) {
      setHighScore('block-drop', scoreRef.current);
      haptics.success();
    }
  }, [highScore]);

  const spawnPiece = useCallback(() => {
    const newPiece = randomPiece();
    const startX = Math.floor((COLS - newPiece[0].length) / 2);
    if (!canPlace(boardRef.current, newPiece, startX, 0)) {
      gameOver();
      return;
    }
    setPiece(newPiece);
    setPieceX(startX);
    setPieceY(0);
  }, [gameOver]);

  const lockPiece = useCallback(() => {
    const newBoard = placePiece(boardRef.current, pieceRef.current, pxRef.current, pyRef.current);
    const { board: clearedBoard, cleared } = clearLines(newBoard);
    setBoard(clearedBoard);
    if (cleared > 0) {
      const points = [0, 100, 300, 500, 800][cleared] || 0;
      addScore(points * level);
      setLines((l) => {
        const newLines = l + cleared;
        setLevel(Math.floor(newLines / 10) + 1);
        return newLines;
      });
      haptics.medium();
    }
    spawnPiece();
  }, [level, spawnPiece]);

  const tick = useCallback(() => {
    if (gameStateRef.current !== 'playing') return;
    const newY = pyRef.current + 1;
    if (canPlace(boardRef.current, pieceRef.current, pxRef.current, newY)) {
      setPieceY(newY);
    } else {
      lockPiece();
    }
  }, [lockPiece]);

  const fps = Math.max(2, 8 - level);
  useGameLoop(tick, gameState === 'playing', fps);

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
        const p = pieceRef.current;
        const x = pxRef.current;
        const y = pyRef.current;
        const b = boardRef.current;

        if (action.direction === 'left') {
          if (canPlace(b, p, x - 1, y)) setPieceX(x - 1);
        } else if (action.direction === 'right') {
          if (canPlace(b, p, x + 1, y)) setPieceX(x + 1);
        } else if (action.direction === 'down') {
          if (canPlace(b, p, x, y + 1)) setPieceY(y + 1);
          else lockPiece();
        } else if (action.direction === 'up') {
          // Hard drop
          let dropY = y;
          while (canPlace(b, p, x, dropY + 1)) dropY++;
          setPieceY(dropY);
          setTimeout(() => lockPiece(), 50);
        }
      } else if (action.type === 'button' && action.button === 'a') {
        const rotated = rotatePiece(pieceRef.current);
        if (canPlace(boardRef.current, rotated, pxRef.current, pyRef.current)) {
          setPiece(rotated);
        }
      }
    },
    [startGame, lockPiece]
  );

  useInput(handleInput);

  // Build display board (board + active piece)
  const displayBoard = board.map((row) => [...row]);
  if (gameState === 'playing' || gameState === 'paused') {
    for (let r = 0; r < piece.length; r++) {
      for (let c = 0; c < piece[r].length; c++) {
        if (piece[r][c]) {
          const nx = pieceX + c;
          const ny = pieceY + r;
          if (ny >= 0 && ny < ROWS && nx >= 0 && nx < COLS) {
            displayBoard[ny][nx] = 1;
          }
        }
      }
    }
  }

  return (
    <View style={styles.container}>
      {/* HUD */}
      <View style={styles.hud}>
        <PixelText size={8}>SCORE:{String(score).padStart(6, '0')}</PixelText>
        <PixelText size={8}>{`LV:${level}`}</PixelText>
        <PixelText size={8}>{`LN:${lines}`}</PixelText>
      </View>

      {/* Game board */}
      <View style={styles.board}>
        {displayBoard.map((row, ri) => (
          <View key={ri} style={styles.row}>
            {row.map((cell, ci) => (
              <View
                key={ci}
                style={[
                  styles.cell,
                  cell ? styles.cellFilled : styles.cellEmpty,
                ]}
              />
            ))}
          </View>
        ))}
      </View>

      {/* Overlays */}
      {gameState === 'ready' && (
        <View style={styles.overlay}>
          <PixelText size={16} align="center">
            BLOCK DROP
          </PixelText>
          <PixelText size={9} align="center" style={styles.overlaySubtext}>
            Press A to start
          </PixelText>
        </View>
      )}

      {gameState === 'paused' && (
        <View style={styles.overlay}>
          <PixelText size={14} align="center">
            PAUSED
          </PixelText>
          <PixelText size={9} align="center" style={styles.overlaySubtext}>
            Press START
          </PixelText>
        </View>
      )}

      {gameState === 'gameover' && (
        <View style={styles.overlay}>
          <PixelText size={14} align="center">
            GAME OVER
          </PixelText>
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
    borderWidth: 0.5,
    borderColor: 'rgba(45,51,32,0.15)',
  },
  cellFilled: {
    backgroundColor: COLORS.screenPixelOn,
  },
  cellEmpty: {
    backgroundColor: 'transparent',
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
