import React from 'react';
import { Text, TextStyle, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

interface Props {
  children: React.ReactNode;
  size?: number;
  color?: string;
  style?: TextStyle;
  align?: 'left' | 'center' | 'right';
}

export const PixelText: React.FC<Props> = ({
  children,
  size = 12,
  color = COLORS.screenPixelOn,
  style,
  align = 'left',
}) => {
  return (
    <Text
      style={[
        styles.text,
        { fontSize: size, color, textAlign: align },
        style,
      ]}
    >
      {children}
    </Text>
  );
};

const styles = StyleSheet.create({
  text: {
    fontFamily: 'monospace',
    fontWeight: '700',
    letterSpacing: 1,
  },
});
