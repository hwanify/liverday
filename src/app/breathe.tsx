import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Platform, StyleSheet, View } from 'react-native';
import { useStore } from '../state/Store';
import { Btn } from '../ui/Button';
import { Page } from '../ui/Page';
import { BUDDY } from '../ui/buddy';
import { T } from '../ui/T';
import { c } from '../ui/tokens';

/** 4초 들이쉬고 6초 내쉬기 × 6번 = 60초 */
const IN = 4000;
const OUT = 6000;
const CYCLE = IN + OUT;
const TOTAL = 60000;

type Phase = 'run' | 'done';

/** 숨 고르기는 차분한 보라 루파가 같이 한다 */
const CALM = BUDDY.lavender;

export default function Breathe() {
  const { logUrge } = useStore();
  /** chat: 루파와 얘기하다가 왔다 → 끝나면 대화로 */
  const { from } = useLocalSearchParams<{ from?: string }>();
  const [phase, setPhase] = useState<Phase>('run');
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
  // '시작하기'를 누르고 들어왔으니 바로 시작한다
  const begin = useRef(() => {});
  useEffect(() => {
    begin.current();
    return stop;
  }, []);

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

  begin.current = start;

  const close = () => {
    stop();
    if (router.canGoBack()) router.back();
    else router.replace('/sos');
  };

  const inCycle = elapsed % CYCLE;
  const inhale = inCycle < IN;
  const phaseLeft = Math.max(1, Math.ceil(((inhale ? IN : CYCLE) - inCycle) / 1000));
  const remain = Math.max(0, Math.ceil((TOTAL - elapsed) / 1000));
  const ring = v.interpolate({ inputRange: [0, 1], outputRange: [0.72, 1] });
  const face = v.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.08] });

  const bottom =
    phase === 'run' ? (
      <Btn title="그만하기" kind="secondary" onPress={close} />
    ) : (
      <View style={{ gap: 8 }}>
        {from === 'chat' ? <Btn title="루파한테 돌아가기" onPress={close} /> : <Btn title="홈으로" onPress={() => router.dismissTo('/')} />}
        <Btn title="한 번 더" kind="secondary" onPress={start} />
      </View>
    );

  return (
    <Page onBack={close} bg={c.bg} scroll={false} bottom={bottom}>
      <View style={s.wrap}>
        {phase === 'run' ? (
          <>
            <T v="display" accessibilityLiveRegion="polite">
              {inhale ? '들이쉬고' : '내쉬고'} {phaseLeft}
            </T>
            <T v="body" color={c.ink2} style={{ marginTop: 4, fontVariant: ['tabular-nums'] }}>
              {inhale ? '코로 천천히' : '입으로 길게'}, {remain}초 남았어요
            </T>
            <View style={s.stage}>
              <Animated.View style={[s.ring, { transform: [{ scale: ring }] }]} />
              <Animated.Image source={CALM.pose} style={[s.art, { transform: [{ scale: face }] }]} accessibilityIgnoresInvertColors />
            </View>
          </>
        ) : null}

        {phase === 'done' ? (
          <>
            <T v="title1" align="center">
              방금 60초를 넘겼어요
            </T>
            <T v="body" color={c.ink2} align="center" style={{ marginTop: 8 }}>
              또 당기면 또 같이 해요.
            </T>
            <View style={s.stage}>
              <View style={s.ring} />
              <Image source={CALM.hello} style={s.art} accessibilityIgnoresInvertColors />
            </View>
          </>
        ) : null}
      </View>
    </Page>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  art: { width: 208, height: 208 },
  stage: { width: 280, height: 280, alignItems: 'center', justifyContent: 'center', marginTop: 28 },
  ring: { position: 'absolute', width: 280, height: 280, borderRadius: 140, backgroundColor: CALM.tint },
});
