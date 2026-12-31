import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { ComponentRef, useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HabitStats, waitingGifts, WALL } from '../core/garlic';
import type { Habit } from '../core/model';
import { CARD_RATIO, CardFace } from '../features/card/CardFace';
import { SEND_LABEL, sendShot, Shot, takeShot } from '../features/card/shot';
import { useStore } from '../state/Store';
import { Btn } from '../ui/Button';
import { Page } from '../ui/Page';
import { T } from '../ui/T';
import { c, MAX_W } from '../ui/tokens';

/**
 * 자랑 카드: 내 수조 그림을 사진으로 보낸다. 홈과 100일을 채운 날의 오른쪽 위에서 연다.
 * 보이는 그림이 곧 보내는 그림. 할 일은 하나(보내기), 고를 것도 하나(습관 이름을 넣을지).
 */
export default function Card() {
  const { loaded, habits, active, stats, data } = useStore();
  const { h, at } = useLocalSearchParams<{ h?: string; at?: string }>();

  if (!loaded) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  const habit = habits.find((x) => x.id === h) ?? active;
  if (!habit) return <Redirect href="/onboarding" />;
  const st = stats[habit.id];
  if (!st || st.garlic < 1) return <Redirect href="/" />;
  const waiting = waitingGifts(habit.id, st.garlic, data.celebrated);
  // 100일을 채운 날에서 열면 그날의 그림 (친구들이 와 있다)
  const hundred = at === String(WALL) && st.garlic >= WALL;
  return <Body habit={habit} st={st} hundred={hundred} tank={hundred ? WALL : waiting.length ? waiting[0] - 1 : st.garlic} />;
}

function Body({ habit, st, hundred, tank }: { habit: Habit; st: HabitStats; hundred: boolean; tank: number }) {
  const { width: winW, height: winH } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [named, setNamed] = useState(true);
  const [shot, setShot] = useState<Shot | null | 'failed'>(null);
  const [note, setNote] = useState('');
  const face = useRef<ComponentRef<typeof View>>(null);

  const days = hundred ? WALL : st.garlic;
  // 위쪽 줄 48 + 그림 + 고르기 48 + 한마디 + 버튼, 그 사이를 뺀 높이에 그림을 맞춘다
  const room = winH - insets.top - Math.max(insets.bottom, 0) - 48 - 8 - 48 - 24 - 78;
  // 4의 배수로: 그림이 정확히 4:5(1080×1350)로 찍히게
  const W = Math.floor(Math.max(200, Math.min(Math.min(winW, MAX_W) - 48, room / CARD_RATIO)) / 4) * 4;

  // 그림이 다 그려진 다음에 찍어 둔다: 누르는 순간에는 바로 보낼 수 있게
  useEffect(() => {
    setShot(null);
    let alive = true;
    const t = setTimeout(async () => {
      const made = await takeShot(face.current, CARD_RATIO);
      if (alive) setShot(made ?? 'failed');
    }, 700);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [habit.id, days, tank, named, W]);

  const send = async () => {
    if (!shot || shot === 'failed') return;
    setNote('');
    const sent = await sendShot(shot);
    if (sent === 'saved') setNote('그림을 저장했어요.');
    if (sent === 'failed') setNote('보내지 못했어요. 다시 눌러 주세요.');
  };

  return (
    <Page
      scroll={false}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      bottom={<Btn title={SEND_LABEL} onPress={send} busy={shot === null} disabled={shot === 'failed'} />}
    >
      <View style={s.body}>
        <View style={s.frame}>
          <View ref={face} collapsable={false}>
            <CardFace habit={habit} days={days} tank={tank} width={W} named={named} friends={hundred} />
          </View>
        </View>
        <Btn title={named ? '습관 이름 빼기' : '습관 이름 넣기'} kind="text" size="md" onPress={() => setNamed((x) => !x)} style={{ marginTop: 8 }} />
        <T v="callout" color={c.ink2} style={s.note} accessibilityLiveRegion="polite">
          {shot === 'failed' ? '그림을 만들지 못했어요. 나갔다가 다시 열어 주세요.' : note}
        </T>
      </View>
    </Page>
  );
}

const s = StyleSheet.create({
  body: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  frame: { borderWidth: StyleSheet.hairlineWidth, borderColor: c.line, borderRadius: 14, overflow: 'hidden' },
  note: { height: 24, textAlign: 'center' },
});
