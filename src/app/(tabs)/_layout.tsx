import { Tabs } from 'expo-router';
import { TabBar } from '../../components/TabBar';

export default function TabsLayout() {
  return (
    <Tabs
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      tabBar={(props: any) => <TabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" options={{ title: '간쉬는날' }} />
      <Tabs.Screen name="history" options={{ title: '기록 · 간쉬는날' }} />
      <Tabs.Screen name="craving" options={{ title: '술 당길 때 · 간쉬는날' }} />
      <Tabs.Screen name="me" options={{ title: '나 · 간쉬는날' }} />
    </Tabs>
  );
}
