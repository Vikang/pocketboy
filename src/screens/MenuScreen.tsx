import React, { useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { PixelText } from '../components/PixelText';
import { COLORS, SCREEN } from '../constants/theme';
import { GAMES } from '../constants/games';
import { useDeviceStore } from '../stores/useDeviceStore';
import { useInput } from '../hooks/useInput';
import { useHaptics } from '../hooks/useHaptics';
import { InputAction } from '../constants/types';

export const MenuScreen: React.FC = () => {
  const menuIndex = useDeviceStore((s) => s.menuIndex);
  const setMenuIndex = useDeviceStore((s) => s.setMenuIndex);
  const setCurrentGame = useDeviceStore((s) => s.setCurrentGame);
  const setMode = useDeviceStore((s) => s.setMode);
  const highScores = useDeviceStore((s) => s.highScores);
  const haptics = useHaptics();

  const handleInput = useCallback(
    (action: InputAction) => {
      if (action.type === 'dpad') {
        if (action.direction === 'up') {
          const next = menuIndex > 0 ? menuIndex - 1 : GAMES.length - 1;
          setMenuIndex(next);
        } else if (action.direction === 'down') {
          const next = menuIndex < GAMES.length - 1 ? menuIndex + 1 : 0;
          setMenuIndex(next);
        }
      } else if (action.type === 'button') {
        if (action.button === 'a' || action.button === 'start') {
          haptics.medium();
          const game = GAMES[menuIndex];
          setCurrentGame(game.id);
          setMode('game');
        }
      }
    },
    [menuIndex]
  );

  useInput(handleInput);

  return (
    <View style={styles.container}>
      <PixelText size={14} align="center" style={styles.header}>
        SELECT GAME
      </PixelText>

      <View style={styles.divider} />

      <View style={styles.gameList}>
        {GAMES.map((game, index) => (
          <View
            key={game.id}
            style={[
              styles.gameItem,
              index === menuIndex && styles.gameItemSelected,
            ]}
          >
            <View style={styles.gameRow}>
              <PixelText size={10}>
                {index === menuIndex ? '\u25B6 ' : '  '}
              </PixelText>
              <View style={styles.gameInfo}>
                <PixelText size={11}>{game.title}</PixelText>
                <PixelText size={8} style={styles.gameDesc}>
                  {game.description}
                </PixelText>
              </View>
            </View>
            <PixelText size={8} style={styles.highScore}>
              {`HI: ${String(highScores[game.id]).padStart(6, '0')}`}
            </PixelText>
          </View>
        ))}
      </View>

      <View style={styles.footer}>
        <PixelText size={8} align="center" style={styles.footerText}>
          [A] SELECT  [B] BACK
        </PixelText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.screenBg,
    width: SCREEN.width,
    height: SCREEN.height,
    padding: 16,
  },
  header: {
    marginBottom: 8,
  },
  divider: {
    height: 2,
    backgroundColor: COLORS.screenPixelOn,
    marginBottom: 12,
    opacity: 0.5,
  },
  gameList: {
    flex: 1,
    gap: 8,
  },
  gameItem: {
    padding: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  gameItemSelected: {
    borderColor: COLORS.screenPixelOn,
    backgroundColor: 'rgba(45,51,32,0.1)',
  },
  gameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  gameInfo: {
    flex: 1,
  },
  gameDesc: {
    opacity: 0.6,
    marginTop: 2,
  },
  highScore: {
    opacity: 0.7,
    marginTop: 4,
    textAlign: 'right',
  },
  footer: {
    marginTop: 8,
  },
  footerText: {
    opacity: 0.6,
  },
});
