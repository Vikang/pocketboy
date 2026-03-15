import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';
import { DeviceMode } from '../constants/types';

interface Props {
  mode: DeviceMode;
}

export const BatteryLED: React.FC<Props> = ({ mode }) => {
  const getLedColor = () => {
    switch (mode) {
      case 'off':
        return COLORS.ledOff;
      case 'booting':
        return COLORS.ledYellow;
      case 'menu':
        return COLORS.ledGreen;
      case 'game':
        return COLORS.ledGreen;
      default:
        return COLORS.ledOff;
    }
  };

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.led,
          { backgroundColor: getLedColor() },
          mode !== 'off' && styles.ledGlow,
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  led: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#00000033',
  },
  ledGlow: {
    shadowColor: '#33FF33',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 4,
  },
});
