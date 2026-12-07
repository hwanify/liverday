import { router, usePathname } from 'expo-router';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from './Icon';
import { FACE } from './Scene';
import { T } from './T';
import { c, MAX_W } from './tokens';

type Href = '/' | '/records' | '/dalgom' | '/sos' | '/me';
const TABS: { href: Href; label: string; icon?: IconName }[] = [
  { href: '/', label: '홈', icon: 'home' },
  { href: '/records', label: '기록', icon: 'calendar' },
  { href: '/dalgom', label: '달곰' },
  { href: '/sos', label: '참기', icon: 'wind' },
  { href: '/me', label: '나', icon: 'user' },
];

const OFF = '#A3A9A4';

/** 아래 탭 5개. 가운데는 달곰 얼굴 (대화) */
export function TabBar() {
  const insets = useSafeAreaInsets();
  const path = usePathname();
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
                <View style={[s.face, on && { borderColor: c.brand }]}>
                  <Image source={FACE} style={s.faceImg} />
                </View>
              )}
              <T v="micro" color={on ? c.ink : '#8C928D'} style={{ marginTop: t.icon ? 3 : 2 }}>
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
    marginTop: -22,
    backgroundColor: '#EAF2EC',
    borderWidth: 2.5,
    borderColor: c.white,
    overflow: 'hidden',
    boxShadow: '0 4px 12px rgba(20, 40, 25, 0.16)',
  },
  faceImg: { width: '100%', height: '100%', transform: [{ scale: 1.18 }, { translateY: 3 }] },
});
