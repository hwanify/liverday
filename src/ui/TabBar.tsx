import { router, usePathname } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../state/Store';
import { buddyOf } from './buddy';
import { Face } from './Face';
import { Icon, IconName } from './Icon';
import { T } from './T';
import { c, MAX_W } from './tokens';

type Href = '/' | '/records' | '/upa' | '/sos' | '/me';
const TABS: { href: Href; label: string; icon?: IconName }[] = [
  { href: '/', label: '홈', icon: 'home' },
  { href: '/records', label: '기록', icon: 'calendar' },
  { href: '/upa', label: '우파' },
  { href: '/sos', label: '참기', icon: 'wind' },
  { href: '/me', label: '나', icon: 'user' },
];

const OFF = '#A1A1AA';

/** 아래 탭 5개. 가운데는 지금 보고 있는 습관의 우파 얼굴 (대화) */
export function TabBar() {
  const insets = useSafeAreaInsets();
  const path = usePathname();
  const { active } = useStore();
  const b = buddyOf(active);
  return (
    <View style={[s.wrap, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      <View style={s.row}>
        {TABS.map((t) => {
          const on = t.href === '/' ? path === '/' || path === '' : path.startsWith(t.href);
          const col = on ? c.ink : OFF;
          return (
            <Pressable
              key={t.href}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={t.label}
              onPress={() => !on && router.navigate(t.href)}
              style={s.tab}
            >
              {t.icon ? (
                <Icon name={t.icon} size={24} color={col} stroke={on ? 2 : 1.8} />
              ) : (
                <View style={[s.face, { borderColor: on ? b.deep : c.white }]}>
                  <Face buddy={b} size={44} />
                </View>
              )}
              <T v="micro" color={on ? c.ink : '#8A8A93'} style={{ marginTop: t.icon ? 3 : 2 }}>
                {t.label}
              </T>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: {
    backgroundColor: c.white,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: c.line,
  },
  row: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: MAX_W,
    alignSelf: 'center',
    height: 58,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 6 },
  face: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginTop: -20,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: c.white,
    boxShadow: '0 4px 12px rgba(24, 24, 40, 0.14)',
  },
});
