import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { HabitSetup } from '../features/habits/HabitSetup';
import { usePro } from '../features/pro/ProProvider';
import { useStore } from '../state/Store';
import { BUDDY, MAIN, WATER } from '../ui/buddy';
import { Btn } from '../ui/Button';
import { Bob, Pond } from '../ui/Pond';
import { T } from '../ui/T';
import { c, MAX_W } from '../ui/tokens';

/** 가운데 앞에 메인(초록)을 크게, 친구 셋은 작게 뒤와 옆에. feet: 바닥에서 띄우는 높이(그림 높이의 비율) */
const GROUP = [
  { b: BUDDY.lavender, x: 0.19, k: 0.33, feet: 0.4, delay: 300 },
  { b: BUDDY.gold, x: 0.8, k: 0.33, feet: 0.42, delay: 900 },
  { b: BUDDY.pink, x: 0.83, k: 0.31, feet: 0.05, delay: 1200 },
  { b: MAIN, x: 0.43, k: 0.64, feet: 0.05, delay: 0 },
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
  const cardW = width - 32;
  // 남는 높이를 그림이 채운다 (아래 글·버튼 자리 216)
  const cardH = Math.round(Math.max(cardW * 0.9, Math.min(cardW * 1.4, winH - insets.top - insets.bottom - 216)));
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={['top', 'bottom', 'left', 'right']}>
      <View style={{ flex: 1, alignItems: 'center' }}>
        <View style={{ width, paddingHorizontal: 16, paddingTop: 8 }}>
          <Pond buddy={WATER} width={cardW} height={cardH} figure={<Group w={cardW} h={cardH} />}>
            <View style={s.title}>
              <T v="captionStrong" color="#4A6FB5">
                루파 친구들과 함께
              </T>
              <T v="title1" align="center" style={{ fontSize: 30, lineHeight: 40, marginTop: 6 }}>
                100일, 루파랑{'\n'}같이 참아요
              </T>
            </View>
          </Pond>
        </View>
        <View style={[s.body, { width }]}>
          <T v="body" color={c.ink2} align="center">
            술 · 담배 · 야식 · 숏폼, 끊고 싶은 걸 고르면{'\n'}습관마다 루파 한 마리가 같이 버텨 줘요.
          </T>
        </View>
      </View>
      <View style={[s.bottom, { width, alignSelf: 'center' }]}>
        <Btn title="시작하기" onPress={() => setStarted(true)} />
        <T v="caption" color={c.ink3} align="center" style={{ marginTop: 12 }}>
          가입 없이 바로 · 기록은 이 폰에만 저장돼요
        </T>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  shadow: { position: 'absolute', bottom: -3, height: 9, borderRadius: 5, backgroundColor: 'rgba(0, 0, 0, 0.06)' },
  title: { position: 'absolute', top: 30, left: 0, right: 0, alignItems: 'center' },
  body: { paddingHorizontal: 28, paddingTop: 22 },
  bottom: { paddingHorizontal: 20, paddingBottom: 12 },
});
