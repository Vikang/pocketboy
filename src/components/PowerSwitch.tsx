import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

interface Props {
  isOn: boolean;
  onToggle: () => void;
}

export const PowerSwitch: React.FC<Props> = ({ isOn, onToggle }) => {
  return (
    <TouchableOpacity onPress={onToggle} activeOpacity={0.7}>
      <View style={styles.track}>
        <View
          style={[
            styles.thumb,
            isOn ? styles.thumbOn : styles.thumbOff,
          ]}
        />
        <Text style={styles.label}>{isOn ? 'ON' : 'OFF'}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  track: {
    width: 50,
    height: 22,
    backgroundColor: '#4A4A4A',
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 2,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  thumb: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.bodyHighlight,
    borderWidth: 1,
    borderColor: '#999',
  },
  thumbOn: {
    marginLeft: 26,
  },
  thumbOff: {
    marginLeft: 0,
  },
  label: {
    position: 'absolute',
    right: 8,
    fontFamily: 'monospace',
    fontSize: 7,
    fontWeight: '700',
    color: '#888',
  },
});
