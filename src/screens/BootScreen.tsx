import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { PixelText } from '../components/PixelText';
import { COLORS, SCREEN, TIMING } from '../constants/theme';
import { useDeviceStore } from '../stores/useDeviceStore';

export const BootScreen: React.FC = () => {
  const setMode = useDeviceStore((s) => s.setMode);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 300);
    const t2 = setTimeout(() => setPhase(2), 800);
    const t3 = setTimeout(() => setPhase(3), 1500);
    const t4 = setTimeout(() => {
      setMode('menu');
    }, TIMING.bootDuration);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, []);

  return (
    <View style={styles.container}>
      {phase >= 1 && (
        <View style={styles.logoContainer}>
          {/* Simple pixel art logo using blocks */}
          <View style={styles.logoRow}>
            <View style={styles.block} />
            <View style={styles.blockEmpty} />
            <View style={styles.block} />
            <View style={styles.blockEmpty} />
            <View style={styles.block} />
          </View>
          <View style={styles.logoRow}>
            <View style={styles.block} />
            <View style={styles.block} />
            <View style={styles.block} />
            <View style={styles.block} />
            <View style={styles.block} />
          </View>
          <View style={styles.logoRow}>
            <View style={styles.blockEmpty} />
            <View style={styles.block} />
            <View style={styles.blockEmpty} />
            <View style={styles.block} />
            <View style={styles.blockEmpty} />
          </View>
        </View>
      )}

      {phase >= 2 && (
        <PixelText size={18} align="center" style={styles.title}>
          POCKETBOY
        </PixelText>
      )}

      {phase >= 3 && (
        <View style={styles.footer}>
          <PixelText size={8} align="center" style={styles.subtitle}>
            {'© 2024 POCKETBOY STUDIOS'}
          </PixelText>
          <View style={styles.loadingBar}>
            <View style={styles.loadingFill} />
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.screenBg,
    width: SCREEN.width,
    height: SCREEN.height,
  },
  logoContainer: {
    marginBottom: 16,
    gap: 3,
  },
  logoRow: {
    flexDirection: 'row',
    gap: 3,
  },
  block: {
    width: 12,
    height: 12,
    backgroundColor: COLORS.screenPixelOn,
  },
  blockEmpty: {
    width: 12,
    height: 12,
    backgroundColor: 'transparent',
  },
  title: {
    marginTop: 12,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    alignItems: 'center',
  },
  subtitle: {
    marginBottom: 8,
    opacity: 0.7,
  },
  loadingBar: {
    width: 100,
    height: 6,
    borderWidth: 1,
    borderColor: COLORS.screenPixelOn,
  },
  loadingFill: {
    height: '100%',
    width: '100%',
    backgroundColor: COLORS.screenPixelOn,
  },
});
