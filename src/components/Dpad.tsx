import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';
import { Direction } from '../constants/types';
import { InputManager } from '../utils/InputManager';
import { useHaptics } from '../hooks/useHaptics';

export const Dpad: React.FC = () => {
  const haptics = useHaptics();

  const onPress = (direction: Direction) => {
    haptics.light();
    InputManager.emitDpad(direction);
  };

  return (
    <View style={styles.container}>
      {/* Vertical bar */}
      <View style={styles.vertical}>
        <TouchableOpacity
          style={[styles.button, styles.up]}
          onPress={() => onPress('up')}
          activeOpacity={0.6}
        >
          <View style={styles.arrow}>
            <View style={[styles.arrowHead, styles.arrowUp]} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.down]}
          onPress={() => onPress('down')}
          activeOpacity={0.6}
        >
          <View style={styles.arrow}>
            <View style={[styles.arrowHead, styles.arrowDown]} />
          </View>
        </TouchableOpacity>
      </View>

      {/* Horizontal bar */}
      <View style={styles.horizontal}>
        <TouchableOpacity
          style={[styles.button, styles.left]}
          onPress={() => onPress('left')}
          activeOpacity={0.6}
        >
          <View style={styles.arrow}>
            <View style={[styles.arrowHead, styles.arrowLeft]} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.right]}
          onPress={() => onPress('right')}
          activeOpacity={0.6}
        >
          <View style={styles.arrow}>
            <View style={[styles.arrowHead, styles.arrowRight]} />
          </View>
        </TouchableOpacity>
      </View>

      {/* Center dot */}
      <View style={styles.center} />
    </View>
  );
};

const DPAD_SIZE = 130;
const BTN_SIZE = DPAD_SIZE / 3;

const styles = StyleSheet.create({
  container: {
    width: DPAD_SIZE,
    height: DPAD_SIZE,
    position: 'relative',
  },
  vertical: {
    position: 'absolute',
    left: BTN_SIZE,
    top: 0,
    width: BTN_SIZE,
    height: DPAD_SIZE,
    backgroundColor: COLORS.dpadColor,
    borderRadius: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 3,
    elevation: 5,
  },
  horizontal: {
    position: 'absolute',
    left: 0,
    top: BTN_SIZE,
    width: DPAD_SIZE,
    height: BTN_SIZE,
    backgroundColor: COLORS.dpadColor,
    borderRadius: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 3,
    elevation: 5,
  },
  center: {
    position: 'absolute',
    left: BTN_SIZE,
    top: BTN_SIZE,
    width: BTN_SIZE,
    height: BTN_SIZE,
    backgroundColor: COLORS.dpadShadow,
    borderRadius: 2,
  },
  button: {
    position: 'absolute',
    width: BTN_SIZE,
    height: BTN_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  up: { top: 0, left: 0 },
  down: { bottom: 0, left: 0 },
  left: { left: 0, top: 0 },
  right: { right: 0, top: 0 },
  arrow: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowHead: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
  },
  arrowUp: {
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderBottomWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: COLORS.dpadHighlight,
  },
  arrowDown: {
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: COLORS.dpadHighlight,
  },
  arrowLeft: {
    borderTopWidth: 8,
    borderBottomWidth: 8,
    borderRightWidth: 10,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderRightColor: COLORS.dpadHighlight,
  },
  arrowRight: {
    borderTopWidth: 8,
    borderBottomWidth: 8,
    borderLeftWidth: 10,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: COLORS.dpadHighlight,
  },
});
