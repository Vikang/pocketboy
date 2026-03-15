import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';
import { ButtonType } from '../constants/types';
import { InputManager } from '../utils/InputManager';
import { useHaptics } from '../hooks/useHaptics';

export const StartSelectButtons: React.FC = () => {
  const haptics = useHaptics();

  const onPress = (button: ButtonType) => {
    haptics.light();
    InputManager.emitButton(button);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.button}
        onPress={() => onPress('select')}
        activeOpacity={0.6}
      >
        <View style={styles.pill} />
        <Text style={styles.label}>SELECT</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => onPress('start')}
        activeOpacity={0.6}
      >
        <View style={styles.pill} />
        <Text style={styles.label}>START</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 20,
    transform: [{ rotate: '-25deg' }],
  },
  button: {
    alignItems: 'center',
    gap: 4,
  },
  pill: {
    width: 36,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.startSelect,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 1,
    elevation: 2,
  },
  label: {
    fontFamily: 'monospace',
    fontSize: 8,
    fontWeight: '700',
    color: COLORS.textLabel,
    letterSpacing: 1,
  },
});
