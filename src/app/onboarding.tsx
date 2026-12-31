import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { HabitSetup } from '../features/habits/HabitSetup';
import { usePro } from '../features/pro/ProProvider';
import { useStore } from '../state/Store';
import { BUDDY, MAIN } from '../ui/buddy';
import { Btn } from '../ui/Button';
import { Bob, Pond } from '../ui/Pond';
import { T } from '../ui/T';
import { c, MAX_W, water } from '../ui/tokens';

/** 가운데 앞에 메인(초록)을 크게, 친구 셋은 작게 뒤와 옆에. feet: 바닥에서 띄우는 높이(그림 높이의 비율) */
const GROUP = [
  { b: BUDDY.lavender, x: 0.2, k: 0.36, feet: 0.46, delay: 300 },
  { b: BUDDY.gold, x: 0.79, k: 0.36, feet: 0.5, delay: 900 },
  { b: BUDDY.pink, x: 0.83, k: 0.32, feet: 0.05, delay: 1200 },
  { b: MAIN, x: 0.42, k: 0.7, feet: 0.05, delay: 0 },
];
/** 작은 폰: 겹치지 않게 넷이 한 줄로, 메인만 크게 */
const GROUP_LOW = [
  { b: BUDDY.lavender, x: 0.14, k: 0.26, feet: 0.1, delay: 300 },
  { b: BUDDY.pink, x: 0.68, k: 0.25, feet: 0.06, delay: 1200 },
  { b: BUDDY.gold, x: 0.87, k: 0.25, feet: 0.13, delay: 900 },
  { b: MAIN, x: 0.41, k: 0.46, feet: 0.05, delay: 0 },
];

function Group({ w, h }: { w: number; h: number }) {
  return (
    <>
      {(h < w * 1.15 ? GROUP_LOW : GROUP).map(({ b, x, k, feet, delay }) => {
        const back = feet > 0.08;
        const size = Math.round(w * k);
        return (
          <View key={b.id} style={{ position: 'absolute', left: Math.round(w * x - size / 2), top: Math.round(h - h * feet - size), width: size, height: size }} pointerEvents="none">
            {!back ? <View style={[s.shadow, { left: size * 0.24, width: size * 0.52 }]} /> : null}
            <Bob delay={delay}>
              <Image source={b.hello} style={{ width: size, height: size }} resizeMode="contain" accessibilityLabel={b.name} />
            </Bob>
          </View>
        );
      })}
    </>
  );
}

/** 처음 시작: 인사 → 습관 고르기 → 하루 비용 → 시작일 → 100일 계획 → (결제가 되면) 유료 화면 → 홈 */
export default function Onboarding() {
  const { loaded, habits, addHabits } = useStore();
  const { adapter } = usePro();
  const { width: winW, height: winH } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);
  /** 제목과 아래 버튼이 실제로 차지한 높이 (글자를 키운 폰에서는 더 크다) */
  const [titleH, setTitleH] = useState(0);
  const [bottomH, setBottomH] = useState(0);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  if (habits.length && !done) return <Redirect href="/" />;

  if (started) {
    return (
      <HabitSetup
        withPlan
        onBackFirst={() => setStarted(false)}
        onDone={async (list) => {
          setDone(true);
          await addHabits(list);
          // 살 수 없을 때(웹·결제 연결 전)는 유료 화면을 먼저 들이밀지 않는다
          router.replace(adapter.live ? '/paywall?from=onboarding' : '/');
        }}
      />
    );
  }

  const width = Math.min(winW, MAX_W);
  // 제목(위)과 버튼(아래)을 뺀 만큼을 수조가 채운다
  const H = Math.round(Math.max(width * 0.8, Math.min(width * 1.45, winH - insets.top - insets.bottom - Math.max(286, titleH + bottomH + 28))));
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={['top', 'bottom', 'left', 'right']}>
      <View style={{ flex: 1, width, alignSelf: 'center' }}>
        <View style={s.title} onLayout={(e) => setTitleH(Math.ceil(e.nativeEvent.layout.height))}>
          <T v="display">100일,{'\n'}루파랑 같이 참아요</T>
        </View>
        <Pond buddy={MAIN} width={width} height={H} label="수조에 모여 있는 루파 넷" figure={<Group w={width} h={H} />} />
      </View>
      <View style={[s.bottom, { width, alignSelf: 'center' }]} onLayout={(e) => setBottomH(Math.ceil(e.nativeEvent.layout.height))}>
        <Btn title="시작하기" onPress={() => setStarted(true)} />
        <T v="callout" color={c.ink3} align="center" style={{ marginTop: 10 }}>
          가입 없이 바로 써요
        </T>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  shadow: { position: 'absolute', bottom: -2, height: 9, borderRadius: '50%', backgroundColor: water.day.shade },
  title: { paddingHorizontal: 24, paddingTop: 26, paddingBottom: 18 },
  bottom: { paddingHorizontal: 24, paddingBottom: 12 },
});
