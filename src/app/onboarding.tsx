import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HabitSetup } from '../features/habits/HabitSetup';
import { useStore } from '../state/Store';
import { BUDDY, WATER } from '../ui/buddy';
import { Btn } from '../ui/Button';
import { Bob, Pond } from '../ui/Pond';
import { T } from '../ui/T';
import { c, MAX_W } from '../ui/tokens';

/** 뒤 둘(보라·노랑)은 작고 조금 위에, 앞 둘(분홍·민트)은 크게 */
const GROUP = [
  { b: BUDDY.lavender, x: 0.15, k: 0.36, feet: 0.12, delay: 300 },
  { b: BUDDY.gold, x: 0.85, k: 0.36, feet: 0.12, delay: 900 },
  { b: BUDDY.pink, x: 0.37, k: 0.42, feet: 0.04, delay: 0 },
  { b: BUDDY.mint, x: 0.63, k: 0.42, feet: 0.04, delay: 600 },
];

function Group({ w, h }: { w: number; h: number }) {
  return (
    <>
      {GROUP.map(({ b, x, k, feet, delay }) => {
        const size = Math.round(w * k);
        return (
          <View key={b.id} style={{ position: 'absolute', left: Math.round(w * x - size / 2), top: Math.round(h - h * feet - size), width: size, height: size }} pointerEvents="none">
            <Bob delay={delay}>
              <Image source={b.hello} style={{ width: size, height: size }} resizeMode="contain" accessibilityLabel={b.name} />
            </Bob>
          </View>
        );
      })}
    </>
  );
}

/** 처음 시작: 인사 → 습관 고르기 → 하루 비용 → 시작일 → 100일 계획 → 유료 화면(닫기 쉬움) */
export default function Onboarding() {
  const { loaded, habits, addHabits } = useStore();
  const { width: winW } = useWindowDimensions();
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
          router.replace('/paywall?from=onboarding');
        }}
      />
    );
  }

  const width = Math.min(winW, MAX_W);
  const cardW = width - 32;
  const cardH = Math.round(cardW * 1.02);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={['top', 'bottom', 'left', 'right']}>
      <View style={{ flex: 1, alignItems: 'center' }}>
        <View style={{ width, paddingHorizontal: 16, paddingTop: 8 }}>
          <Pond buddy={WATER} width={cardW} height={cardH} figure={<Group w={cardW} h={cardH} />}>
            <View style={s.title}>
              <T v="captionStrong" color="#4A6FB5">
                우파 친구들과 함께
              </T>
              <T v="title1" align="center" style={{ fontSize: 30, lineHeight: 40, marginTop: 6 }}>
                100일, 우파랑{'\n'}같이 참아요
              </T>
            </View>
          </Pond>
        </View>
        <View style={[s.body, { width }]}>
          <T v="body" color={c.ink2} align="center">
            술 · 담배 · 야식 · 숏폼, 끊고 싶은 걸 고르면{'\n'}습관마다 우파 한 마리가 같이 버텨 줘요.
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
  title: { position: 'absolute', top: 30, left: 0, right: 0, alignItems: 'center' },
  body: { paddingHorizontal: 28, paddingTop: 22 },
  bottom: { paddingHorizontal: 20, paddingBottom: 12 },
});
