import React, { useEffect } from 'react';
import { StyleSheet, View, SafeAreaView, Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { DeviceShell } from './src/components/DeviceShell';
import { SoundManager } from './src/utils/SoundManager';

export default function App() {
  useEffect(() => {
    SoundManager.initialize();
    return () => {
      SoundManager.cleanup();
    };
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <DeviceShell />
        </View>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safe: {
    flex: 1,
    backgroundColor: '#2A2A2A',
  },
  container: {
    flex: 1,
    backgroundColor: '#2A2A2A',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Platform.OS === 'web' ? 20 : 10,
    paddingHorizontal: 10,
  },
});
