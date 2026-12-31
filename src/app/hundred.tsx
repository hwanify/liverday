import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Image, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { duration, wonSay } from '../core/format';
import { keptDates, WALL } from '../core/garlic';
import { seedOf, tankAt } from '../core/tank';
import { DateKey, fromKey } from '../lib/date';
import { useStore } from '../state/Store';
import { Btn } from '../ui/Button';
import { BUDDY_LIST, buddyOf } from '../ui/buddy';
import { Bob, Pond } from '../ui/Pond';
import { T } from '../ui/T';
import { TankLayer } from '../ui/Tank';
import { c, MAX_W } from '../ui/tokens';
import { WornBuddy } from '../ui/Wear';

const md = (key: DateKey) => {
  const d = fromKey(key);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
};

/** 놀러 온 친구 셋의 자리: 내 루파 왼쪽 물속에 떠 있다 (x: 가운데, top: 위에서, k: 크기. 수조 폭·높이의 비율) */
const SPOTS = [
  { x: 0.15, top: 0.26, k: 0.25, delay: 300 },
  { x: 0.4, top: 0.1, k: 0.21, delay: 900 },
  { x: 0.31, top: 0.5, k: 0.2, delay: 1300 },
];
/** 낮은 수조(작은 폰): 물 위쪽에 한 줄로 */
const SPOTS_LOW = [
  { x: 0.1, top: 0.14, k: 0.18, delay: 300 },
  { x: 0.26, top: 0.06, k: 0.17, delay: 900 },
  { x: 0.41, top: 0.12, k: 0.16, delay: 1300 },
];
/** 숫자와 한마디, 아낀 것과 버튼의 높이. 작은 폰에서는 줄여서 버튼이 늘 화면 안에 있게 (홈과 같은 방식) */
const TALL = { head: 188, foot: 164 };
const SHORT = { head: 144, foot: 140 };

/**
 * 100일을 채운 날. 100일째 선물을 연 다음에 한 번 뜨고, 기록에서 다시 볼 수 있다.
 * 홈과 같은 종이: 숫자 하나 · 수조 하나 · 버튼 하나. 처음 화면처럼 친구 넷이 다시 모인다 (말로 알리지 않는다).
 */
export default function Hundred() {
  const { loaded, habits, active, stats, data, today } = useStore();
  const { h } = useLocalSearchParams<{ h?: string }>();
  const { width: winW, height: winH } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  if (!loaded) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  const habit = habits.find((x) => x.id === h) ?? active;
  if (!habit) return <Redirect href="/onboarding" />;
  const st = stats[habit.id];
  if (!st || st.garlic < WALL) return <Redirect href="/" />;

  const b = buddyOf(habit);
  const seed = seedOf(habit);
  const W = Math.min(winW, MAX_W);
  const room = winH - insets.top - Math.max(insets.bottom, 12);
  const small = room < W * 0.8 + TALL.head + TALL.foot;
  const size = small ? SHORT : TALL;
  const H = Math.round(Math.max(W * 0.5, Math.min(W * 1.05, room - size.head - size.foot)));
  const spots = H < W * 0.95 ? SPOTS_LOW : SPOTS;
  const filledOn = keptDates(habit, data.logs[habit.id], today)[WALL - 1];
  const gain = habit.perDay > 0 ? wonSay(habit.perDay * WALL) : habit.minutes > 0 ? duration(habit.minutes * WALL) : null;
  const friends = BUDDY_LIST.filter((x) => x.id !== b.id);
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ alignItems: 'center' }} showsVerticalScrollIndicator={false}>
        <View style={{ width: W, paddingTop: insets.top }}>
          <View style={[s.pad, { height: size.head, justifyContent: 'flex-end', paddingBottom: small ? 14 : 20 }]}>
            <T v="bodyStrong">{habit.name}</T>
            <View style={s.number}>
              <T v="hero" style={small ? s.numberSmall : null}>
                {WALL}
              </T>
              <T v={small ? 'title1' : 'display'} style={{ marginLeft: 5, marginBottom: small ? 8 : 7 }}>
                일
              </T>
            </View>
            <T v="body" color={c.ink2}>
              {filledOn ? `${md(habit.startDate)}에 시작해서 ${md(filledOn)}에 다 채웠어요.` : '100일을 다 채웠어요.'}
            </T>
          </View>

          <View>
            <Pond
              buddy={b}
              width={W}
              height={H}
              scene={
                <>
                  {friends.map((f, i) => {
                    const sp = spots[i];
                    const F = Math.round(W * sp.k);
                    return (
                      <View key={f.id} pointerEvents="none" style={{ position: 'absolute', left: Math.round(W * sp.x - F / 2), top: Math.round(H * sp.top) + 8, width: F, height: F }}>
                        <Bob delay={sp.delay}>
                          <Image source={f.hello} style={{ width: F, height: F }} resizeMode="contain" accessibilityLabel={f.name} />
                        </Bob>
                      </View>
                    );
                  })}
                  <TankLayer buddy={b} seed={seed} width={W} height={H} kept={WALL} />
                </>
              }
              art={(F) => <WornBuddy buddy={b} size={F} wear={tankAt(seed, WALL).filter((t) => t.kind === 'wear')} />}
            />
          </View>

          <View style={[s.pad, { height: size.foot, paddingTop: small ? 12 : 20 }]}>
            <View style={{ flex: 1 }}>
              {gain ? <T v="title2">{gain}을 아꼈어요</T> : null}
              {st.garlic === WALL ? (
                <T v="body" color={c.ink2} style={{ marginTop: gain ? 2 : 0 }}>
                  내일부터는 두 번째 100일이에요.
                </T>
              ) : null}
            </View>
            <Btn title="좋아" onPress={close} />
          </View>
          <View style={{ height: Math.max(insets.bottom, 12) }} />
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  pad: { paddingHorizontal: 24 },
  number: { flexDirection: 'row', alignItems: 'flex-end', alignSelf: 'flex-start', marginLeft: -3 },
  numberSmall: { fontSize: 66, lineHeight: 74, letterSpacing: -3 },
});
