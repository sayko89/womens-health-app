// App.js — Entry Point

import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import { LoadingSpinner } from './src/components';
import WebFrame from './src/components/WebFrame';
import { AppStateProvider, useAppState } from './src/state/AppState';

// Kayıtlı veri okunmadan ekranlar açılırsa örnek veri bir an görünüp kaybolur.
function Root() {
  const { ready } = useAppState();
  return ready ? <AppNavigator /> : <LoadingSpinner />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppStateProvider>
        <StatusBar style="dark" />
        <WebFrame>
          <Root />
        </WebFrame>
      </AppStateProvider>
    </SafeAreaProvider>
  );
}
