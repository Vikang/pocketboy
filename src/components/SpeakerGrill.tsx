import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

export const SpeakerGrill: React.FC = () => {
  return (
    <View style={styles.container}>
      {Array.from({ length: 6 }).map((_, i) => (
        <View key={i} style={styles.slot} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 4,
    transform: [{ rotate: '-30deg' }],
  },
  slot: {
    width: 30,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: COLORS.speakerSlot,
  },
});
