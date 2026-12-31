import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Image, Linking, StyleSheet, View } from 'react-native';
import { TIPS } from '../content/tips';
import { REFUSALS } from '../lib/refusals';
import { useStore } from '../state/Store';
import { BUDDY } from '../ui/buddy';
import { Btn } from '../ui/Button';
import { HabitTabs } from '../ui/HabitTabs';
import { Page } from '../ui/Page';
import { Row } from '../ui/Row';
import { T } from '../ui/T';
import { c } from '../ui/tokens';

const LINES = [
  { name: '정신건강위기상담', num: '1577-0199', desc: '마음이 많이 힘들 때, 24시간' },
  { name: '자살예방상담', num: '109', desc: '스스로를 해치고 싶을 때, 24시간' },
];
/** 담배를 참는 사람에게만 */
const QUIT_LINE = { name: '금연상담전화', num: '1544-9030', desc: '담배를 끊는 데 도움이 필요할 때' };

/**
 * 참기 힘들 때: 60초 숨 고르기가 먼저. 아래로 내려가면 팁 · (술) 자리에서 하는 말 · 도움 전화.
 * 자리에서 하는 말은 입으로 하는 말이라 복사하지 않는다. 보내는 말(복사)은 대화 → '술자리가 생겼어'에 있다.
 */
export default function Sos() {
  const { loaded, habits, active } = useStore();
  const [pick, setPick] = useState<string | null>(null);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  if (!active) return <Redirect href="/onboarding" />;

  const habit = habits.find((h) => h.id === pick) ?? active;
  const says = REFUSALS.filter((x) => x.group === 'seat');
  const calls = habits.some((h) => h.kind === 'smoking') ? [...LINES, QUIT_LINE] : LINES;

  return (
    <Page onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
      <View style={s.breathe}>
        <Image source={BUDDY.lavender.pose} style={{ width: 168, height: 168 }} accessibilityIgnoresInvertColors />
        <T v="title1" align="center" style={{ marginTop: 10 }}>
          60초만 같이 숨 쉬어요
        </T>
        <T v="body" color={c.ink2} align="center" style={{ marginTop: 4 }}>
          당기는 마음은 잠깐이면 지나가요.
        </T>
        <Btn title="시작하기" onPress={() => router.push('/breathe')} style={{ alignSelf: 'stretch', marginTop: 20 }} />
      </View>

      <T v="title2" style={s.h}>
        이렇게 해 보세요
      </T>
      {habits.length > 1 ? <HabitTabs habits={habits} activeId={habit.id} onPick={setPick} /> : null}
      <View style={s.list}>
        {TIPS[habit.kind].map((t) => (
          <T key={t} v="body">
            {t}
          </T>
        ))}
      </View>

      {habit.kind === 'alcohol' ? (
        <>
          <T v="title2" style={s.h}>
            술자리에서 거절할 때
          </T>
          <View style={s.list}>
            {says.map((l) => (
              <T key={l.text} v="body" accessibilityLabel={`${l.when}: ${l.text}`}>
                “{l.text}”
              </T>
            ))}
          </View>
        </>
      ) : null}

      <T v="title2" style={s.h}>
        혼자 버티기 힘들면
      </T>
      {calls.map((l) => (
        <Row
          key={l.num}
          title={l.name}
          sub={l.desc}
          right={
            <T v="title3" style={{ textDecorationLine: 'underline' }}>
              {l.num}
            </T>
          }
          onPress={() => Linking.openURL(`tel:${l.num.replace(/-/g, '')}`)}
          label={`${l.name} ${l.num} 전화하기`}
          chevron={false}
        />
      ))}
      <T v="caption" color={c.ink3} style={{ paddingHorizontal: 24, marginTop: 20 }}>
        이 앱은 진단이나 치료를 대신하지 않아요.
      </T>
    </Page>
  );
}

const s = StyleSheet.create({
  breathe: { alignItems: 'center', paddingHorizontal: 24 },
  h: { paddingHorizontal: 24, marginTop: 44, marginBottom: 6 },
  list: { paddingHorizontal: 24, paddingTop: 4, gap: 12 },
});
