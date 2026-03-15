import React from 'react';
import { View, Text, StyleSheet, StatusBar } from 'react-native';
import { COLORS, SCREEN } from '../constants/theme';
import { useDeviceStore } from '../stores/useDeviceStore';
import { useStorage } from '../hooks/useStorage';
import { BatteryLED } from './BatteryLED';
import { PowerSwitch } from './PowerSwitch';
import { Dpad } from './Dpad';
import { ActionButtons } from './ActionButtons';
import { StartSelectButtons } from './StartSelectButtons';
import { SpeakerGrill } from './SpeakerGrill';
import { ScanlineOverlay } from './ScanlineOverlay';
import { BootScreen } from '../screens/BootScreen';
import { MenuScreen } from '../screens/MenuScreen';
import { GameScreen } from '../screens/GameScreen';

export const DeviceShell: React.FC = () => {
  const mode = useDeviceStore((s) => s.mode);
  const togglePower = useDeviceStore((s) => s.togglePower);

  // Initialize storage persistence
  useStorage();

  const renderScreen = () => {
    switch (mode) {
      case 'off':
        return <View style={styles.screenOff} />;
      case 'booting':
        return <BootScreen />;
      case 'menu':
        return <MenuScreen />;
      case 'game':
        return <GameScreen />;
      default:
        return <View style={styles.screenOff} />;
    }
  };

  return (
    <View style={styles.outerBody}>
      <StatusBar barStyle="dark-content" />

      {/* Top section: LED + Label + Power */}
      <View style={styles.topBar}>
        <BatteryLED mode={mode} />
        <View style={styles.labelContainer}>
          <Text style={styles.brandLabel}>POCKETBOY</Text>
          <Text style={styles.subLabel}>Pocket Game System</Text>
        </View>
        <PowerSwitch isOn={mode !== 'off'} onToggle={togglePower} />
      </View>

      {/* Screen bezel */}
      <View style={styles.screenBezel}>
        <View style={styles.screenInner}>
          {renderScreen()}
          {mode !== 'off' && (
            <ScanlineOverlay width={SCREEN.width} height={SCREEN.height} />
          )}
        </View>
      </View>

      {/* Controls area */}
      <View style={styles.controlsArea}>
        <View style={styles.controlsRow}>
          {/* D-pad on left */}
          <View style={styles.dpadContainer}>
            <Dpad />
          </View>

          {/* A/B on right */}
          <View style={styles.abContainer}>
            <ActionButtons />
          </View>
        </View>

        {/* Start/Select */}
        <View style={styles.startSelectRow}>
          <StartSelectButtons />
        </View>

        {/* Speaker grill */}
        <View style={styles.speakerRow}>
          <View style={styles.speakerSpacer} />
          <SpeakerGrill />
        </View>
      </View>

      {/* Bottom accent line */}
      <View style={styles.bottomAccent} />
    </View>
  );
};

const styles = StyleSheet.create({
  outerBody: {
    flex: 1,
    backgroundColor: COLORS.bodyOuter,
    borderRadius: 24,
    paddingTop: 16,
    paddingBottom: 20,
    paddingHorizontal: 16,
    // Beveled edge effect
    borderWidth: 2,
    borderTopColor: COLORS.bodyHighlight,
    borderLeftColor: COLORS.bodyHighlight,
    borderBottomColor: COLORS.bodyShadow,
    borderRightColor: COLORS.bodyShadow,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
    maxWidth: 360,
    width: '100%',
    alignSelf: 'center',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    marginBottom: 10,
  },
  labelContainer: {
    alignItems: 'center',
  },
  brandLabel: {
    fontFamily: 'monospace',
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.textLabel,
    letterSpacing: 4,
  },
  subLabel: {
    fontFamily: 'monospace',
    fontSize: 7,
    color: COLORS.textLight,
    letterSpacing: 2,
    marginTop: 2,
  },
  screenBezel: {
    backgroundColor: COLORS.screenBezel,
    borderRadius: 12,
    padding: 10,
    // Inner shadow effect
    borderWidth: 2,
    borderTopColor: '#4A4238',
    borderLeftColor: '#4A4238',
    borderBottomColor: '#6A6258',
    borderRightColor: '#6A6258',
  },
  screenInner: {
    width: SCREEN.width,
    height: SCREEN.height,
    backgroundColor: COLORS.screenBg,
    borderRadius: 4,
    overflow: 'hidden',
    alignSelf: 'center',
  },
  screenOff: {
    flex: 1,
    backgroundColor: '#1A1A1A',
  },
  controlsArea: {
    flex: 1,
    paddingTop: 20,
    justifyContent: 'flex-start',
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  dpadContainer: {
    marginLeft: 4,
  },
  abContainer: {
    marginRight: 4,
  },
  startSelectRow: {
    alignItems: 'center',
    marginTop: 24,
  },
  speakerRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingRight: 24,
    marginTop: 20,
  },
  speakerSpacer: {
    flex: 1,
  },
  bottomAccent: {
    height: 3,
    backgroundColor: COLORS.bodyDark,
    borderRadius: 2,
    marginTop: 8,
    opacity: 0.5,
  },
});
