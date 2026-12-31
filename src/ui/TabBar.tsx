import { router, usePathname } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { T } from './T';
import { c, MAX_W } from './tokens';

type Href = '/' | '/records' | '/upa' | '/me';
/** 속을 채운 그림 (24×24). cut 은 흰 줄로 파낸다 */
const TABS: { href: Href; label: string; d: string; cut?: string }[] = [
  { href: '/', label: '홈', d: 'M10.9 3.6a1.7 1.7 0 0 1 2.2 0l7.2 6.2c.5.4.7 1 .7 1.6v7.4a2.2 2.2 0 0 1-2.2 2.2h-3.4v-4.6a1.4 1.4 0 0 0-1.4-1.4h-4a1.4 1.4 0 0 0-1.4 1.4V21H5.2A2.2 2.2 0 0 1 3 18.8V11.4c0-.6.2-1.2.7-1.6Z' },
  { href: '/records', label: '기록', d: 'M6.5 3h11A2.5 2.5 0 0 1 20 5.5v13a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 18.5v-13A2.5 2.5 0 0 1 6.5 3Z', cut: 'M8 8.5h8M8 12.5h8M8 16.5h4.5' },
  { href: '/upa', label: '대화', d: 'M12 3.5c-5 0-9 3.3-9 7.5 0 2.4 1.4 4.5 3.5 5.9l-.5 3c-.1.6.5 1 1 .7l3.5-2.2c.5.1 1 .1 1.5.1 5 0 9-3.3 9-7.5s-4-7.5-9-7.5Z' },
  { href: '/me', label: '나', d: 'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM12 14c-4.5 0-8 2.2-8 5.1 0 1.1.8 1.9 1.9 1.9h12.2c1.1 0 1.9-.8 1.9-1.9 0-2.9-3.5-5.1-8-5.1Z' },
];

const OFF = '#C4C4CB';

/** 아래 탭 4개. '참기 힘들어'는 홈과 대화에서 바로 연다 */
export function TabBar() {
  const insets = useSafeAreaInsets();
  const path = usePathname();
  return (
    <View style={[s.wrap, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      <View style={s.row}>
        {TABS.map((t) => {
          const on = t.href === '/' ? path === '/' || path === '' : path.startsWith(t.href);
          return (
            <Pressable
              key={t.href}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={t.label}
              onPress={() => !on && router.navigate(t.href)}
              style={s.tab}
            >
              <Svg width={25} height={25} viewBox="0 0 24 24">
                <Path d={t.d} fill={on ? c.ink : OFF} />
                {t.cut ? <Path d={t.cut} stroke={c.white} strokeWidth={1.7} strokeLinecap="round" fill="none" /> : null}
              </Svg>
              <T v="micro" color={on ? c.ink : c.ink3} style={{ marginTop: 3 }}>
                {t.label}
              </T>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** 탭 바가 차지하는 높이 (아래 안전 영역 빼고) */
export const TAB_H = 56;

const s = StyleSheet.create({
  wrap: { backgroundColor: c.white, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line },
  row: { flexDirection: 'row', width: '100%', maxWidth: MAX_W, alignSelf: 'center', height: TAB_H },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
