import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { LiverArt } from '../components/Liver';
import { BackLink, Button, Screen, T } from '../components/ui';
import { penCircle } from '../lib/handdrawn';
import { colors, fonts } from '../lib/theme';
import { useAppStore } from '../state/AppStore';

/** 4초 들이쉬고 6초 내쉬기 × 6번 = 1분 */
const IN = 4000;
const OUT = 6000;
const CYCLE = IN + OUT;
const TOTAL = 60000;

type Phase = 'ready' | 'run' | 'done';

const RING = penCircle(130, 130, 114, 108, 11);

export default function Breathe() {
  const { logUrge } = useAppStore();
  const [phase, setPhase] = useState<Phase>('ready');
  const [elapsed, setElapsed] = useState(0);
  const v = useRef(new Animated.Value(0)).current;
  const anim = useRef<Animated.CompositeAnimation | null>(null);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = () => {
    anim.current?.stop();
    anim.current = null;
    if (tick.current) clearInterval(tick.current);
    tick.current = null;
  };
  useEffect(() => stop, []);

  function start() {
    stop();
    v.setValue(0);
    setElapsed(0);
    setPhase('run');
    const useNativeDriver = Platform.OS !== 'web';
    const ease = Easing.inOut(Easing.sin);
    anim.current = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: IN, easing: ease, useNativeDriver }),
        Animated.timing(v, { toValue: 0, duration: OUT, easing: ease, useNativeDriver }),
      ]),
      { iterations: TOTAL / CYCLE },
    );
    anim.current.start();
    const t0 = Date.now();
    tick.current = setInterval(() => {
      const e = Date.now() - t0;
      if (e >= TOTAL) {
        stop();
        setPhase('done');
        logUrge();
        return;
      }
      setElapsed(e);
    }, 200);
  }

  function quit() {
    stop();
    v.setValue(0);
    setPhase('ready');
  }

  const inCycle = elapsed % CYCLE;
  const inhale = inCycle < IN;
  const phaseLeft = Math.max(1, Math.ceil(((inhale ? IN : CYCLE) - inCycle) / 1000));
  const remain = Math.max(0, Math.ceil((TOTAL - elapsed) / 1000));

  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1.06] });
  const ring = v.interpolate({ inputRange: [0, 1], outputRange: [0.84, 1.18] });

  const stage = (mood: 2 | 3) => (
    <View style={s.stage}>
      <Animated.View style={[s.ringWrap, { transform: [{ scale: phase === 'done' ? 1 : ring }] }]}>
        <Svg width={260} height={260} viewBox="0 0 260 260">
          <Path d={RING} fill="none" stroke={colors.red} strokeWidth={2.4} strokeLinecap="round" />
        </Svg>
      </Animated.View>
      <Animated.View style={{ transform: [{ scale: phase === 'done' ? 1 : scale }] }}>
        <LiverArt mood={mood} size={180} />
      </Animated.View>
    </View>
  );

  return (
    <Screen>
      <BackLink label={phase === 'run' ? '← 그만하고 나가기' : '← 돌아가기'} />

      {phase === 'ready' ? (
        <View style={s.wrap}>
          <Text style={s.kicker}>1분 숨 고르기</Text>
          <T variant="display" style={s.center}>
            {'딱 1분만\n같이 숨 쉬자'}
          </T>
          <T variant="sub" style={[s.center, { marginTop: 8 }]}>
            {'간이 커지면 코로 들이쉬고,\n작아지면 입으로 천천히 내쉬어요.'}
          </T>
          {stage(2)}
          <Button title="시작하기" onPress={start} style={s.btn} />
        </View>
      ) : null}

      {phase === 'run' ? (
        <View style={s.wrap}>
          <Text style={s.kicker} accessibilityLiveRegion="polite">
            남은 시간 0:{String(remain).padStart(2, '0')}
          </Text>
          <Text style={s.phase} accessibilityLiveRegion="polite">
            {inhale ? '들이쉬고' : '내쉬고'}
          </Text>
          <Text style={s.count}>{phaseLeft}</Text>
          {stage(2)}
          <Button title="그만하기" variant="outline" onPress={quit} style={s.btn} />
        </View>
      ) : null}

      {phase === 'done' ? (
        <View style={s.wrap}>
          <Text style={s.kicker}>1분 완료</Text>
          <T variant="display" style={s.center}>
            1분 버텼다.
          </T>
          <T variant="sub" style={[s.center, { marginTop: 8 }]}>
            {'당기는 마음도 파도처럼 왔다가 가요.\n방금 그 1분을 넘긴 거, 진짜 대단한 거야.'}
          </T>
          {stage(3)}
          <Button title="한 번 더" variant="outline" onPress={start} style={s.btn} />
          <Button
            title="거절 멘트 보기"
            variant="outline"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/craving'))}
            style={{ marginTop: 10, alignSelf: 'stretch' }}
          />
          <Button title="홈으로" onPress={() => router.dismissTo('/')} style={{ marginTop: 10, alignSelf: 'stretch' }} />
        </View>
      ) : null}
    </Screen>
  );
}

const s = StyleSheet.create({
  wrap: { alignItems: 'center', paddingTop: 22 },
  center: { textAlign: 'center' },
  kicker: { fontFamily: fonts.bold, fontSize: 14, color: colors.redText, marginBottom: 8, fontVariant: ['tabular-nums'] },
  phase: { fontFamily: fonts.heavy, fontSize: 34, lineHeight: 44, color: colors.ink, letterSpacing: -0.6 },
  count: { fontFamily: fonts.num, fontSize: 40, lineHeight: 44, color: colors.redBig },
  stage: { width: 280, height: 280, alignItems: 'center', justifyContent: 'center', marginVertical: 10 },
  ringWrap: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  btn: { marginTop: 8, alignSelf: 'stretch' },
});
