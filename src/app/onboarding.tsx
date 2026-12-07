import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HabitSetup } from '../features/habits/HabitSetup';
import { useStore } from '../state/Store';
import { Btn } from '../ui/Button';
import { Scene } from '../ui/Scene';
import { T } from '../ui/T';
import { c, MAX_W } from '../ui/tokens';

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
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={['bottom', 'left', 'right']}>
      <View style={{ flex: 1, alignItems: 'center' }}>
        <View style={{ width }}>
          <Scene width={width} phase="day" pose="hello" sprigs={12} topInset={0} />
        </View>
        <View style={[s.body, { width }]}>
          <T v="title1" align="center" style={{ fontSize: 30, lineHeight: 40 }}>
            100일만 참아 보자,{'\n'}곰처럼.
          </T>
          <T v="body" color={c.ink2} align="center" style={{ marginTop: 12 }}>
            술 · 담배 · 야식 · 숏폼, 끊고 싶은 걸 고르면{'\n'}참은 날마다 마늘 한 알을 모아 드려요.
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
  body: { marginTop: -10, paddingHorizontal: 28, backgroundColor: c.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 28 },
  bottom: { paddingHorizontal: 20, paddingBottom: 12 },
});
