import { ReactNode, useEffect, useId, useRef } from 'react';
import { Animated, Easing, Image, ImageSourcePropType, Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { Buddy } from './buddy';
import { T } from './T';
import { c, night as N } from './tokens';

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

/** 올라가는 물방울: 가로 위치(비율) · 크기 · 걸리는 시간 · 처음 기다림 */
const BUBBLES = [
  { x: 0.07, s: 9, dur: 9000, delay: 0 },
  { x: 0.19, s: 6, dur: 7000, delay: 2600 },
  { x: 0.31, s: 13, dur: 11000, delay: 5200 },
  { x: 0.46, s: 7, dur: 8000, delay: 900 },
  { x: 0.6, s: 10, dur: 10000, delay: 6400 },
  { x: 0.74, s: 12, dur: 12000, delay: 3400 },
  { x: 0.9, s: 6, dur: 7600, delay: 1800 },
];

const PLANKTON = [
  [0.12, 0.18], [0.27, 0.42], [0.38, 0.12], [0.55, 0.3], [0.7, 0.1], [0.86, 0.22], [0.2, 0.62], [0.62, 0.52], [0.9, 0.46],
];

function Bubble({ x, s, dur, delay, width, height, color, line }: { x: number; s: number; dur: number; delay: number; width: number; height: number; color: string; line: string }) {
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
    borderColor: line,
    opacity: v.interpolate({ inputRange: [0, 0.08, 0.78, 1], outputRange: [0, 1, 1, 0] }),
    transform: [
      { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -(height + s * 2)] }) },
      { translateX: v.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, 4, 0, -4, 0] }) },
    ],
  };
  return <Animated.View pointerEvents="none" style={[st.bubble, { bottom: -s }, style]} />;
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
 * 홈 물속 카드: 친구 색 물 · 올라가는 물방울 · 수초 · 모래, 오른쪽 아래에 우파.
 * figure 를 주면 우파 대신 그것을 그린다 (처음 화면의 네 친구처럼).
 * art 를 주면 우파 자리(크기 F)에 그림 대신 그것을 그린다 (자라는 우파).
 * scene 은 물방울과 우파 사이에 그린다 (수조 물건).
 * children 은 카드 위에 겹쳐 그린다 (숫자·막대).
 */
export function Pond({
  buddy,
  width,
  height,
  phase = 'day',
  image,
  line,
  figure,
  art,
  scene,
  water,
  radius = 28,
  children,
}: {
  buddy: Buddy;
  width: number;
  height: number;
  phase?: Phase;
  /** 우파 그림 (buddy.hello / buddy.pose) */
  image?: ImageSourcePropType;
  /** 우파 말풍선 */
  line?: string;
  figure?: ReactNode;
  /** 우파 자리에 그릴 것. 정사각형 한 변 길이를 받는다 */
  art?: (size: number) => ReactNode;
  /** 물속 물건 층 (수조). 물방울 위, 우파 뒤에 그린다 */
  scene?: ReactNode;
  /** 물 색을 직접 줄 때 (다크 모드 시안 등). 없으면 낮은 친구 색, 밤은 남색 */
  water?: { top: string; bottom: string; weed: string; sand: string };
  radius?: number;
  children?: ReactNode;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const dark = phase === 'night';
  const W = width;
  const H = height;
  const top = water?.top ?? (dark ? N.top : buddy.tint);
  const bottom = water?.bottom ?? (dark ? N.bottom : mix(buddy.tint, buddy.body, 0.42));
  const weed = water?.weed ?? (dark ? '#4A4F96' : mix(buddy.body, buddy.deep, 0.3));
  const sand = water?.sand ?? (dark ? '#262A58' : mix(buddy.tint, buddy.body, 0.55));

  const F = Math.round(Math.min(W * 0.56, H * 0.72));
  const right = Math.round(W * 0.03);
  const feet = Math.round(H * 0.045);
  const figTop = H - feet - F;
  // 말풍선은 오른쪽에 붙이고 폭을 줄여서 왼쪽 숫자와 겹치지 않게, 꼬리는 우파 머리 위로
  const sayRight = right + Math.round(F * 0.08);
  const tailRight = Math.round(F * 0.42 - 5);

  return (
    <View style={{ width: W, height: H, borderRadius: radius, overflow: 'hidden', backgroundColor: top }}>
      <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={`w${id}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={top} />
            <Stop offset="1" stopColor={bottom} />
          </LinearGradient>
          <RadialGradient id={`l${id}`} cx={dark ? '0.85' : '0.12'} cy="0" r="0.9">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={dark ? 0.16 : 0.75} />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={W} height={H} fill={`url(#w${id})`} />
        <Rect x={0} y={0} width={W} height={H} fill={`url(#l${id})`} />
        {dark ? PLANKTON.map(([x, y], i) => <Circle key={i} cx={x * W} cy={y * H} r={i % 3 === 0 ? 1.6 : 1.1} fill="#FFFFFF" opacity={0.45} />) : null}
        {/* 수초: 우파 뒤쪽과 가운데 */}
        <Path d={blade(W * 0.5, H, H * 0.22, -6, 7)} fill={weed} opacity={dark ? 0.7 : 0.5} />
        <Path d={blade(W * 0.535, H, H * 0.15, 5, 6)} fill={weed} opacity={dark ? 0.55 : 0.38} />
        <Path d={blade(W * 0.93, H, H * 0.36, -10, 9)} fill={weed} opacity={dark ? 0.7 : 0.5} />
        <Path d={blade(W * 0.965, H, H * 0.24, 6, 7)} fill={weed} opacity={dark ? 0.55 : 0.38} />
        {/* 모래 */}
        <Path
          d={`M0 ${H - H * 0.1}C${W * 0.25} ${H - H * 0.14} ${W * 0.5} ${H - H * 0.06} ${W * 0.75} ${H - H * 0.1}S${W} ${H - H * 0.09} ${W} ${H - H * 0.09}V${H}H0Z`}
          fill={sand}
          opacity={dark ? 1 : 0.55}
        />
        <Ellipse cx={W - right - F * 0.5} cy={H - feet + 2} rx={F * 0.26} ry={5} fill="#000000" opacity={dark ? 0.22 : 0.06} />
        <Ellipse cx={W * 0.58} cy={H - H * 0.045} rx={6} ry={3.5} fill={weed} opacity={0.35} />
        <Ellipse cx={W * 0.62} cy={H - H * 0.03} rx={4} ry={2.6} fill={weed} opacity={0.28} />
      </Svg>

      {BUBBLES.map((b, i) => (
        <Bubble
          key={i}
          {...b}
          width={W}
          height={H}
          color={dark ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.55)'}
          line={dark ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.95)'}
        />
      ))}

      {scene}

      {figure ?? (
        <>
          <View style={{ position: 'absolute', right, top: figTop, width: F, height: F }} pointerEvents="none">
            <Bob>
              {art ? art(F) : <Image source={image ?? buddy.hello} style={{ width: F, height: F }} resizeMode="contain" accessibilityIgnoresInvertColors />}
            </Bob>
          </View>
          {line ? (
            <View style={[st.say, { right: sayRight, bottom: H - figTop - F * 0.04, maxWidth: W * 0.42 }]}>
              <T v="captionStrong" color={c.ink}>
                {line}
              </T>
              <View style={[st.tail, { right: tailRight }]} />
            </View>
          ) : null}
        </>
      )}

      {children ? (
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          {children}
        </View>
      ) : null}
    </View>
  );
}

const st = StyleSheet.create({
  bubble: { position: 'absolute', borderWidth: 1 },
  say: {
    position: 'absolute',
    backgroundColor: c.white,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    boxShadow: '0 4px 14px rgba(24, 24, 40, 0.10)',
  },
  tail: {
    position: 'absolute',
    bottom: -4,
    width: 10,
    height: 10,
    backgroundColor: c.white,
    transform: [{ rotate: '45deg' }],
    borderRadius: 2,
  },
});
