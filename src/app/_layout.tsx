import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { Platform, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NotifyBridge } from '../features/notify/NotifyBridge';
import { createPurchasesAdapter } from '../features/pro/adapter';
import { ProProvider } from '../features/pro/ProProvider';
import { FONT_ASSETS } from '../lib/fonts';
// 웹: 홈 화면 추가 이벤트를 일찍 받아두려고 먼저 불러온다
import '../lib/pwa';
import { colors } from '../lib/theme';
import { AppStoreProvider } from '../state/AppStore';

// 웹: 한국어가 단어 중간에서 줄바꿈되지 않게
if (Platform.OS === 'web' && typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = '* { word-break: keep-all; overflow-wrap: break-word; }';
  document.head.appendChild(style);
}

// 결제 어댑터는 앱 전체에 하나 (웹은 결제 없음, 네이티브는 RevenueCat 키가 있을 때만)
const purchases = createPurchasesAdapter();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(FONT_ASSETS);
  if (!fontsLoaded && !fontError) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  return (
    <SafeAreaProvider>
      <ProProvider adapter={purchases}>
        <AppStoreProvider>
          <StatusBar style="dark" />
          <NotifyBridge />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.bg },
              title: '간쉬는날',
            }}
          >
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="onboarding" />
            <Stack.Screen name="checkin" options={{ animation: 'slide_from_bottom' }} />
            <Stack.Screen name="breathe" options={{ animation: 'fade' }} />
            <Stack.Screen name="help" />
            <Stack.Screen name="milestone" options={{ animation: 'fade' }} />
            <Stack.Screen name="share" />
            <Stack.Screen name="stamps" />
            <Stack.Screen name="guide/index" />
            <Stack.Screen name="guide/[id]" />
            <Stack.Screen name="data" />
            <Stack.Screen name="report" />
            <Stack.Screen name="install" />
            <Stack.Screen name="coach" />
            <Stack.Screen name="legal/[doc]" />
            <Stack.Screen name="paywall" options={{ animation: 'slide_from_bottom' }} />
          </Stack>
        </AppStoreProvider>
      </ProProvider>
    </SafeAreaProvider>
  );
}
