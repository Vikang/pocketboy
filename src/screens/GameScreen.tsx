import React, { useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS, SCREEN } from '../constants/theme';
import { useDeviceStore } from '../stores/useDeviceStore';
import { useInput } from '../hooks/useInput';
import { BlockDropGame } from '../games/block-drop/BlockDropGame';
import { SnakeByteGame } from '../games/snake-byte/SnakeByteGame';
import { SpacePebblesGame } from '../games/space-pebbles/SpacePebblesGame';
import { InputAction } from '../constants/types';

export const GameScreen: React.FC = () => {
  const currentGame = useDeviceStore((s) => s.currentGame);
  const gameState = useDeviceStore((s) => s.gameState);
  const setMode = useDeviceStore((s) => s.setMode);
  const setCurrentGame = useDeviceStore((s) => s.setCurrentGame);
  const resetGame = useDeviceStore((s) => s.resetGame);

  const handleInput = useCallback(
    (action: InputAction) => {
      // B button returns to menu when in ready or gameover state
      if (
        action.type === 'button' &&
        action.button === 'b' &&
        (gameState === 'ready' || gameState === 'gameover')
      ) {
        resetGame();
        setCurrentGame(null);
        setMode('menu');
      }
    },
    [gameState]
  );

  useInput(handleInput);

  return (
    <View style={styles.container}>
      {currentGame === 'block-drop' && <BlockDropGame />}
      {currentGame === 'snake-byte' && <SnakeByteGame />}
      {currentGame === 'space-pebbles' && <SpacePebblesGame />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: SCREEN.width,
    height: SCREEN.height,
    backgroundColor: COLORS.screenBg,
  },
});
