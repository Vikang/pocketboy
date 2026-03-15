import React, { useState } from 'react';
import { View, Pressable, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';
import { ButtonType } from '../constants/types';
import { InputManager } from '../utils/InputManager';
import { useHaptics } from '../hooks/useHaptics';

export const ActionButtons: React.FC = () => {
  const haptics = useHaptics();
  const [pressedA, setPressedA] = useState(false);
  const [pressedB, setPressedB] = useState(false);

  const onPress = (button: ButtonType) => {
    haptics.medium();
    InputManager.emitButton(button);
  };

  return (
    <View style={styles.container}>
      {/* B button (left, lower) */}
      <Pressable
        onPressIn={() => setPressedB(true)}
        onPressOut={() => setPressedB(false)}
        onPress={() => onPress('b')}
        style={({ pressed }) => [
          styles.button,
          styles.buttonB,
          pressed && styles.buttonPressed,
        ]}
      >
        <View style={[styles.buttonInner, pressedB && styles.buttonInnerPressed]}>
          <Text style={styles.buttonLabel}>B</Text>
        </View>
      </Pressable>

      {/* A button (right, higher) */}
      <Pressable
        onPressIn={() => setPressedA(true)}
        onPressOut={() => setPressedA(false)}
        onPress={() => onPress('a')}
        style={({ pressed }) => [
          styles.button,
          styles.buttonA,
          pressed && styles.buttonPressed,
        ]}
      >
        <View style={[styles.buttonInner, pressedA && styles.buttonInnerPressed]}>
          <Text style={styles.buttonLabel}>A</Text>
        </View>
      </Pressable>
    </View>
  );
};

const BUTTON_SIZE = 52;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    backgroundColor: COLORS.buttonA,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 3,
    elevation: 5,
  },
  buttonA: {
    marginTop: -20,
  },
  buttonB: {
    marginTop: 10,
  },
  buttonPressed: {
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    transform: [{ translateY: 2 }],
  },
  buttonInner: {
    width: BUTTON_SIZE - 8,
    height: BUTTON_SIZE - 8,
    borderRadius: (BUTTON_SIZE - 8) / 2,
    backgroundColor: COLORS.buttonA,
    borderWidth: 1,
    borderTopColor: '#E05080',
    borderLeftColor: '#E05080',
    borderBottomColor: '#A02850',
    borderRightColor: '#A02850',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonInnerPressed: {
    borderTopColor: '#A02850',
    borderLeftColor: '#A02850',
    borderBottomColor: '#E05080',
    borderRightColor: '#E05080',
  },
  buttonLabel: {
    color: '#FFFFFF',
    fontFamily: 'monospace',
    fontSize: 16,
    fontWeight: '900',
  },
});
