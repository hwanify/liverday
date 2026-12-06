import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { LiverArt } from '../components/Liver';
import { Button, Card, Screen, T } from '../components/ui';
import { won } from '../lib/format';
import { Milestone, MILESTONE_COPY, MILESTONES } from '../lib/milestones';
import { colors, fonts } from '../lib/theme';
import { useAppStore } from '../state/AppStore';

/** 마일스톤 축하 (3·7·30·100일) */
export default function MilestoneScreen() {
  const { d } = useLocalSearchParams<{ d?: string }>();
  const { stats } = useAppStore();
  const days = (MILESTONES as readonly number[]).includes(Number(d)) ? (Number(d) as Milestone) : 3;
  const copy = MILESTONE_COPY[days];
  const pop = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(pop, { toValue: 1, friction: 5, tension: 70, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [pop]);

  const scale = pop.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] });
  const mood = days >= 30 ? 4 : 3;

  return (
    <Screen>
      <Confetti />
      <View style={s.top}>
        <View style={s.pill}>
          <Text style={s.pillText}>축하해요!</Text>
        </View>
        <Animated.View style={{ transform: [{ scale }], opacity: pop }}>
          <LiverArt mood={mood} size={230} />
        </Animated.View>
        <View style={s.numRow}>
          <Text style={s.num}>{days}</Text>
          <Text style={s.unit}>일</Text>
        </View>
        <T variant="title" style={s.center}>
          {copy.title}
        </T>
      </View>

      <Card tone="soft" style={{ marginTop: 18 }}>
        <Text style={s.line}>“{copy.line}”</Text>
        <Text style={s.by}>간이 하는 말</Text>
      </Card>

      {stats ? (
        <Card style={s.money}>
          <Text style={s.moneyLabel}>지금까지 아낀 술값</Text>
          <Text style={s.moneyValue}>{won(stats.savedMoney)}</Text>
        </Card>
      ) : null}

      <Button title="카드로 자랑하기" onPress={() => router.replace('/share')} style={{ marginTop: 20 }} />
      <Button title="계속하기" variant="outline" onPress={() => router.dismissTo('/')} style={{ marginTop: 10 }} />

      {days >= 7 ? (
        <Pressable accessibilityRole="button" onPress={() => router.push('/paywall?from=milestone')} style={s.pro}>
          <Text style={s.proText}>
            {days}일 해낸 기념으로 <Text style={s.proLink}>Pro 7일 무료 체험 보기</Text>
          </Text>
        </Pressable>
      ) : null}
    </Screen>
  );
}

/** 위쪽에 뿌려진 색종이 (가볍게, 그림만) */
function Confetti() {
  const bits = [
    { x: 30, y: 40, c: colors.sun, r: 0 },
    { x: 90, y: 110, c: colors.violet, r: 30 },
    { x: 300, y: 50, c: colors.primary, r: -20 },
    { x: 340, y: 150, c: colors.mint, r: 45 },
    { x: 60, y: 210, c: colors.primary, r: 15 },
    { x: 320, y: 260, c: colors.sun, r: -40 },
    { x: 180, y: 20, c: colors.mint, r: 10 },
  ];
  return (
    <View style={[s.confetti, { pointerEvents: 'none' }]}>
      <Svg width="100%" height={320} viewBox="0 0 390 320" preserveAspectRatio="xMidYMin slice">
        {bits.map((b, i) =>
          i % 2 ? (
            <Rect key={i} x={b.x} y={b.y} width={14} height={7} rx={3} fill={b.c} transform={`rotate(${b.r} ${b.x} ${b.y})`} />
          ) : (
            <Circle key={i} cx={b.x} cy={b.y} r={5} fill={b.c} />
          ),
        )}
        <Path d="M250 90q6 -10 12 0t12 0" stroke={colors.violet} strokeWidth={3} fill="none" strokeLinecap="round" />
        <Path d="M120 270q6 -10 12 0t12 0" stroke={colors.primary} strokeWidth={3} fill="none" strokeLinecap="round" />
      </Svg>
    </View>
  );
}

const s = StyleSheet.create({
  confetti: { position: 'absolute', left: -20, right: -20, top: 0 },
  top: { alignItems: 'center', paddingTop: 30 },
  pill: { backgroundColor: colors.primary, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 7, marginBottom: 6 },
  pillText: { fontFamily: fonts.heavy, fontSize: 14, color: colors.white },
  numRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4, marginTop: 4 },
  num: { fontFamily: fonts.heavy, fontSize: 80, lineHeight: 88, color: colors.primary, letterSpacing: -3 },
  unit: { fontFamily: fonts.heavy, fontSize: 30, color: colors.primary },
  center: { textAlign: 'center', marginTop: 2 },
  line: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 25, color: colors.ink },
  by: { fontFamily: fonts.regular, fontSize: 12, color: colors.primaryDark, marginTop: 6 },
  money: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  moneyLabel: { fontFamily: fonts.bold, fontSize: 14, color: colors.sub },
  moneyValue: { fontFamily: fonts.heavy, fontSize: 22, color: colors.ink },
  pro: { marginTop: 16, paddingVertical: 8, alignItems: 'center' },
  proText: { fontFamily: fonts.regular, fontSize: 13.5, color: colors.sub },
  proLink: { fontFamily: fonts.bold, color: colors.violet, textDecorationLine: 'underline' },
});
