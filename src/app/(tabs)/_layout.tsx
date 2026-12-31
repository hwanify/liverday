import { Tabs } from 'expo-router';
import { TabBar } from '../../ui/TabBar';

export default function TabsLayout() {
  return (
    <Tabs tabBar={() => <TabBar />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: '백일루파' }} />
      <Tabs.Screen name="records" options={{ title: '기록 · 백일루파' }} />
      <Tabs.Screen name="upa" options={{ title: '루파와 이야기 · 백일루파' }} />
      <Tabs.Screen name="sos" options={{ title: '참기 · 백일루파' }} />
      <Tabs.Screen name="me" options={{ title: '나 · 백일루파' }} />
    </Tabs>
  );
}
