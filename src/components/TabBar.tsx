import { router, usePathname } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors, fonts, MAX_WIDTH } from '../lib/theme';

type Href = '/' | '/history' | '/craving' | '/me';
const ORDER: { name: string; href: Href }[] = [
  { name: 'index', href: '/' },
  { name: 'history', href: '/history' },
  { name: 'craving', href: '/craving' },
  { name: 'me', href: '/me' },
];

const TABS: Record<string, { label: string; icon: (c: string) => React.ReactNode }> = {
  index: {
    label: '홈',
    icon: (c) => <Path d="M4 11l8-6.5 8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" stroke={c} />,
  },
  history: {
    label: '기록',
    icon: (c) => <Path d="M4.5 6.5h15v13.5h-15zM4.5 10.5h15M9 4v4M15 4v4" stroke={c} />,
  },
  craving: {
    label: '당길 때',
    icon: (c) => <Path d="M3 14c2.5-3 4.5-3 7 0s4.5 3 7 0 3-2.4 4-1.5M3 9c2.5-3 4.5-3 7 0s4.5 3 7 0 3-2.4 4-1.5" stroke={c} />,
  },
  me: {
    label: '나',
    icon: (c) => (
      <>
        <Circle cx={12} cy={8.5} r={3.8} stroke={c} />
        <Path d="M4.5 20.5c1.4-3.8 4.2-5.6 7.5-5.6s6.1 1.8 7.5 5.6" stroke={c} />
      </>
    ),
  },
};

/** 아래 탭 바 */
export function TabBar() {
  const insets = useSafeAreaInsets();
  const path = usePathname();
  return (
    <View style={[s.wrap, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={s.row}>
        {ORDER.map((r) => {
          const tab = TABS[r.name];
          const on = r.href === '/' ? path === '/' || path === '' : path.startsWith(r.href);
          const c = on ? colors.primary : colors.faint;
          return (
            <Pressable
              key={r.name}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={tab.label}
              onPress={() => {
                if (!on) router.navigate(r.href);
              }}
              style={s.tab}
            >
              <Svg width={26} height={26} viewBox="0 0 24 24" fill="none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                {tab.icon(c)}
              </Svg>
              <Text style={[s.label, { color: on ? colors.ink : colors.faint }]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    boxShadow: '0 -4px 24px rgba(80, 40, 30, 0.08)',
    paddingTop: 8,
  },
  row: { flexDirection: 'row', width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  tab: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 4 },
  label: { fontFamily: fonts.bold, fontSize: 11.5 },
});
