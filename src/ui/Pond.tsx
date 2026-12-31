import { ReactNode, useEffect, useId, useRef } from 'react';
import { Animated, Easing, Image, Platform, StyleSheet, View } from 'react-native';
import Svg, { Ellipse, Path } from 'react-native-svg';
import type { Buddy } from './buddy';
import { water } from './tokens';

const native = Platform.OS !== 'web';

export type Phase = 'day' | 'night';

/** 밤: 20시 ~ 아침 6시 */
export function phaseOf(hour: number): Phase {
  return hour >= 20 || hour < 6 ? 'night' : 'day';
}

/** 두 색 섞기 (#RRGGBB) */
export function mix(a: string, b: string, t: number): string {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const x = p(a);
  const y = p(b);
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}

/** 올라가는 물방울 셋: 가로 위치(비율) · 크기 · 걸리는 시간 · 처음 기다림 */
const BUBBLES = [
  { x: 0.13, s: 8, dur: 9000, delay: 400 },
  { x: 0.37, s: 12, dur: 11000, delay: 4200 },
  { x: 0.9, s: 7, dur: 8000, delay: 2400 },
];

function Bubble({ x, s, dur, delay, width, height, color }: { x: number; s: number; dur: number; delay: number; width: number; height: number; color: string }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(v, { toValue: 1, duration: dur, easing: Easing.linear, useNativeDriver: native }),
        Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: native }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v, dur, delay]);
  const style = {
    left: Math.round(x * width),
    width: s,
    height: s,
    borderRadius: s / 2,
    backgroundColor: color,
    opacity: v.interpolate({ inputRange: [0, 0.08, 0.78, 1], outputRange: [0, 1, 1, 0] }),
    transform: [
      { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -(height * 0.88 - 24)] }) },
      { translateX: v.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, 4, 0, -4, 0] }) },
    ],
  };
  return <Animated.View pointerEvents="none" style={[st.bubble, { bottom: Math.round(height * 0.12) }, style]} />;
}

/** 위아래로 살짝 떠 있는 움직임 */
export function Bob({ children, delay = 0, distance = 5 }: { children: ReactNode; delay?: number; distance?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const ease = Easing.inOut(Easing.sin);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 1600, easing: ease, useNativeDriver: native }),
        Animated.timing(v, { toValue: 0, duration: 1600, easing: ease, useNativeDriver: native }),
      ]),
    );
    const t = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(t);
      loop.stop();
    };
  }, [v, delay]);
  return <Animated.View style={{ transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -distance] }) }] }}>{children}</Animated.View>;
}

function blade(x: number, base: number, h: number, lean: number, w: number): string {
  const f = (n: number) => n.toFixed(1);
  return (
    `M${f(x)} ${f(base)}` +
    `C${f(x - w)} ${f(base - h * 0.4)} ${f(x + lean - w)} ${f(base - h * 0.75)} ${f(x + lean)} ${f(base - h)}` +
    `C${f(x + lean + w)} ${f(base - h * 0.72)} ${f(x + w * 1.4)} ${f(base - h * 0.38)} ${f(x + w)} ${f(base)}Z`
  );
}

/**
 * 수조: 단색 물 · 모래 · 수초 몇 가닥, 오른쪽 아래에 루파. 그라데이션도 그림자도 없다.
 * 화면 폭을 꽉 채우고 위는 물결(wave). 시트 안에서는 radius 를 주고 wave 를 끈다.
 * figure 를 주면 루파 대신 그것을 그린다 (처음 화면의 네 친구처럼).
 * art 를 주면 루파 자리(크기 F)에 그림 대신 그것을 그린다 (선물을 쓴 루파).
 * scene 은 물방울과 루파 사이에 그린다 (수조 물건).
 */
export function Pond({
  buddy,
  width: W,
  height: H,
  phase = 'day',
  figure,
  art,
  scene,
  wave = true,
  radius = 0,
  label,
  children,
}: {
  buddy: Buddy;
  width: number;
  height: number;
  phase?: Phase;
  figure?: ReactNode;
  /** 루파 자리에 그릴 것. 정사각형 한 변 길이를 받는다 */
  art?: (size: number) => ReactNode;
  /** 물속 물건 층 (수조). 물방울 위, 루파 뒤에 그린다 */
  scene?: ReactNode;
  wave?: boolean;
  radius?: number;
  /** 화면 읽기용 이름. 물·물건·루파 그림을 하나로 묶어 읽는다 (기본: '초록 루파의 수조') */
  label?: string;
  children?: ReactNode;
}) {
  const p = water[phase];
  const F = Math.round(Math.min(W * 0.56, H * 0.72));
  const right = Math.round(W * 0.04);
  const feet = Math.round(H * 0.045);
  const x = (n: number) => (n * W).toFixed(1);
  const sandY = H * 0.9;

  return (
    <View style={{ width: W, height: H, borderRadius: radius, overflow: 'hidden' }}>
      {/* 그림은 한 덩어리로 읽고, 누를 수 있는 것(children)만 따로 읽는다 */}
      <View style={StyleSheet.absoluteFill} accessible={native} accessibilityRole="image" accessibilityLabel={label ?? `${buddy.name}의 수조`}>
        <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={StyleSheet.absoluteFill}>
          <Path d={wave ? `M0 13C${x(0.12)} 1 ${x(0.22)} 1 ${x(0.34)} 10S${x(0.58)} 20 ${x(0.7)} 10S${x(0.9)} 1 ${x(1)} 9V${H}H0Z` : `M0 0H${W}V${H}H0Z`} fill={p.water} />
          <Path d={blade(W * 0.52, H * 0.94, H * 0.2, -6, 7)} fill={p.weed} />
          <Path d={blade(W * 0.94, H * 0.94, H * 0.3, -9, 9)} fill={p.weed} />
          <Path d={`M0 ${sandY + 2}C${x(0.2)} ${sandY - 9} ${x(0.42)} ${sandY + 7} ${x(0.66)} ${sandY - 1}S${x(0.92)} ${sandY - 5} ${W} ${sandY}V${H}H0Z`} fill={p.sand} />
          {figure ? null : <Ellipse cx={W - right - F * 0.5} cy={H - feet + 1} rx={F * 0.24} ry={5} fill={p.shade} />}
        </Svg>

        {BUBBLES.map((b, i) => (
          <Bubble key={i} {...b} width={W} height={H} color={p.bubble} />
        ))}

        {scene}

        {figure ?? (
          <View style={{ position: 'absolute', right, top: H - feet - F, width: F, height: F }} pointerEvents="none">
            <Bob>{art ? art(F) : <Image source={buddy.hello} style={{ width: F, height: F }} resizeMode="contain" accessibilityIgnoresInvertColors />}</Bob>
          </View>
        )}
      </View>

      {children ? (
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          {children}
        </View>
      ) : null}
    </View>
  );
}

const st = StyleSheet.create({
  bubble: { position: 'absolute' },
});
