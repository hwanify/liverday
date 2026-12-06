import { Stack } from 'expo-router';
import { Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ProProvider } from '../features/pro/ProProvider';
import { colors } from '../lib/theme';
import { AppStoreProvider } from '../state/AppStore';

// 웹: 한국어가 단어 중간에서 줄바꿈되지 않게
if (Platform.OS === 'web' && typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = '* { word-break: keep-all; overflow-wrap: break-word; }';
  document.head.appendChild(style);
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ProProvider>
        <AppStoreProvider>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.bg },
              title: '간쉬는날',
            }}
          />
        </AppStoreProvider>
      </ProProvider>
    </SafeAreaProvider>
  );
}
