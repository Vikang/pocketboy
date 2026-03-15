import React from 'react';
import { View, StyleSheet } from 'react-native';

interface Props {
  width: number;
  height: number;
}

export const ScanlineOverlay: React.FC<Props> = ({ width, height }) => {
  const lines = Math.floor(height / 3);
  return (
    <View style={[styles.container, { width, height }]} pointerEvents="none">
      {Array.from({ length: lines }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.line,
            { top: i * 3 },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    overflow: 'hidden',
  },
  line: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.08)',
  },
});
