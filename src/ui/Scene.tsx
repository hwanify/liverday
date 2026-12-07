import { memo, ReactNode, useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Image, ImageSourcePropType, Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { T } from './T';
import { c } from './tokens';

/** 달곰 포즈 그림 (assets/dalgom, 600×600 투명 PNG) */
export const POSES = {
  hello: require('../../assets/dalgom/hello.png'),
  garlic: require('../../assets/dalgom/garlic.png'),
  jump: require('../../assets/dalgom/jump.png'),
  mug: require('../../assets/dalgom/mug.png'),
  cheer: require('../../assets/dalgom/cheer.png'),
  sleep: require('../../assets/dalgom/sleep.png'),
} satisfies Record<string, ImageSourcePropType>;
export type Pose = keyof typeof POSES;

export const FACE = require('../../assets/dalgom/face.png') as ImageSourcePropType;

export type Phase = 'day' | 'evening' | 'night';

export function phaseOf(hour: number): Phase {
  if (hour >= 6 && hour < 17) return 'day';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

const PAL: Record<Phase, Record<string, string>> = {
  day: {
    skyTop: '#BCDFF1', skyBottom: '#EDF6EE', sun: '#FFE7A8', halo: '#FFF6DC',
    far: '#CADFD7', mid: '#A6CCB4', hill: '#88BB95', meadow: '#9FD090', meadowEdge: '#B2DBA2',
    cave: '#3B3430', caveIn: '#594C45', rock: '#7A9E83', sprig: '#4A9653', sprigDark: '#37793F',
  },
  evening: {
    skyTop: '#F2C2B4', skyBottom: '#F8E7D7', sun: '#FFC58E', halo: '#FFE6CD',
    far: '#DCC6CC', mid: '#BDB2BE', hill: '#94B48C', meadow: '#A6C98C', meadowEdge: '#B7D49F',
    cave: '#3B3430', caveIn: '#5B4A43', rock: '#86997E', sprig: '#4D8F4E', sprigDark: '#3A733C',
  },
  night: {
    skyTop: '#1B2341', skyBottom: '#394673', sun: '#F7E8B4', halo: '#58628F',
    far: '#36425F', mid: '#2F4A56', hill: '#2C5045', meadow: '#325B47', meadowEdge: '#3B684F',
    cave: '#131415', caveIn: '#262321', rock: '#3D5E4E', sprig: '#5E9C67', sprigDark: '#4A8253',
  },
};

const VB_W = 390;
const VB_H = 340;
/** 발이 닿는 높이 (viewBox 기준) */
const FEET_Y = 312;
const BEAR_X = 0.4;

// 쑥 자리: 곰 발치에서 가까운 순서. 참은 날이 늘수록 하나씩 돋아난다
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Spot = { x: number; y: number; s: number; flip: boolean };
const SPOTS: Spot[] = (() => {
  const rnd = mulberry32(100);
  const out: Spot[] = [];
  const bx = VB_W * BEAR_X;
  while (out.length < 100) {
    const x = 10 + rnd() * (VB_W - 20);
    const y = 276 + rnd() * 44;
    // 곰 몸 뒤에는 두지 않는다
    if (Math.abs(x - bx) < 46 && y < 314) continue;
    // 동굴 입구 앞은 비워 둔다
    if (x > 300 && x < 372 && y < 290) continue;
    if (out.some((p) => (p.x - x) ** 2 + ((p.y - y) * 1.6) ** 2 < 120)) continue;
    out.push({ x, y, s: 0.75 + rnd() * 0.5, flip: rnd() > 0.5 });
  }
  return out.sort((a, b) => Math.hypot(a.x - bx, (a.y - FEET_Y) * 2) - Math.hypot(b.x - bx, (b.y - FEET_Y) * 2));
})();

const Sprig = memo(function Sprig({ p, col, dark }: { p: Spot; col: string; dark: string }) {
  return (
    <G transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${(p.flip ? -p.s : p.s).toFixed(2)} ${p.s.toFixed(2)})`}>
      <Path d="M0 0C0-6 1-12 0-19" stroke={dark} strokeWidth={1.6} strokeLinecap="round" fill="none" />
      <Path d="M0-5C-6-6-9.5-10-9.5-13.5-5.5-12.8-2-10 0-7z" fill={col} />
      <Path d="M0-10C5.5-11 9-14.5 9-18 5-17 1.8-14.5 0-12z" fill={col} />
      <Path d="M0-15.5C-2.6-18.5-2.2-22.5 0-25 2.2-22.5 2.6-18.5 0-15.5z" fill={dark} />
    </G>
  );
});

function Bob({ children, on }: { children: ReactNode; on: boolean }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!on) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(v, { toValue: 0, duration: 1300, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== 'web' }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [on, v]);
  const ty = v.interpolate({ inputRange: [0, 1], outputRange: [0, -4] });
  return <Animated.View style={{ transform: [{ translateY: ty }] }}>{children}</Animated.View>;
}

/**
 * 홈 풍경: 하늘 · 산 · 동굴 · 달곰. 참은 날(이번 벽 기준)만큼 쑥이 돋아난다.
 * width 에 맞춰 390:340 비율로 그린다.
 */
export function Scene({
  width,
  phase,
  pose,
  sprigs,
  bubble,
  topInset = 0,
  children,
}: {
  width: number;
  phase: Phase;
  pose: Pose;
  /** 돋아난 쑥 수 (0~100) */
  sprigs: number;
  bubble?: string;
  /** 상태 표시줄 높이. 풍경 위쪽을 그만큼 늘린다 */
  topInset?: number;
  /** 풍경 위에 띄울 버튼들 */
  children?: ReactNode;
}) {
  const k = width / VB_W;
  const h = Math.round(VB_H * k) + topInset;
  const P = PAL[phase];
  const shown = useMemo(() => SPOTS.slice(0, Math.max(0, Math.min(100, sprigs))).sort((a, b) => a.y - b.y), [sprigs]);
  const bearW = Math.round(width * 0.44);
  const bearLeft = Math.round(width * BEAR_X - bearW / 2);
  const bearTop = Math.round(topInset + FEET_Y * k - bearW * 0.985);

  return (
    <View style={{ width, height: h, overflow: 'hidden' }}>
      <Svg width={width} height={h} viewBox={`0 ${-topInset / k} ${VB_W} ${VB_H + topInset / k}`} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={P.skyTop} />
            <Stop offset="1" stopColor={P.skyBottom} />
          </LinearGradient>
          <RadialGradient id="halo" cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor={P.halo} stopOpacity={0.9} />
            <Stop offset="1" stopColor={P.halo} stopOpacity={0} />
          </RadialGradient>
          <LinearGradient id="cave" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={P.cave} />
            <Stop offset="1" stopColor={P.caveIn} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={-topInset / k - 1} width={VB_W} height={VB_H + topInset / k + 2} fill="url(#sky)" />
        {phase === 'night' ? (
          <G>
            {[
              [40, 40, 1.4], [92, 78, 1], [150, 30, 1.2], [205, 66, 0.9], [250, 22, 1.3], [118, 120, 0.8], [30, 110, 1], [360, 120, 0.9], [215, 118, 1.1],
            ].map(([x, y, rr], i) => (
              <Circle key={i} cx={x} cy={y} r={rr} fill="#FFFFFF" opacity={0.85} />
            ))}
            <Circle cx={318} cy={62} r={44} fill="url(#halo)" />
            {/* 반달: 달곰 가슴 무늬처럼 */}
            <Path d="M318 40a22 22 0 1 0 15 38 18 18 0 0 1-15-38z" fill={P.sun} />
          </G>
        ) : (
          <G>
            <Circle cx={318} cy={64} r={52} fill="url(#halo)" />
            <Circle cx={318} cy={64} r={24} fill={P.sun} />
          </G>
        )}
        <Path d="M0 190C40 160 70 152 105 166 140 124 176 112 212 150 242 132 272 126 302 142 332 116 366 112 390 130V340H0Z" fill={P.far} />
        <Path d="M0 226C50 192 92 186 132 206 172 182 208 178 244 200 284 176 334 170 390 196V340H0Z" fill={P.mid} />
        {/* 동굴이 있는 언덕 */}
        <Path d="M206 340C222 262 270 214 326 206 362 202 384 210 390 214V340Z" fill={P.hill} />
        <Path d="M296 286C296 252 314 236 336 236 358 236 376 252 376 286Z" fill={P.rock} opacity={0.55} />
        <Path d="M304 288C304 258 318 245 336 245 354 245 368 258 368 288Z" fill="url(#cave)" />
        {/* 앞 들판 */}
        <Path d="M0 268C70 252 150 254 222 266 292 278 352 272 390 262V340H0Z" fill={P.meadow} />
        <Path d="M0 268C70 252 150 254 222 266 292 278 352 272 390 262" stroke={P.meadowEdge} strokeWidth={3} fill="none" />
        {shown.map((p, i) => (
          <Sprig key={i} p={p} col={P.sprig} dark={P.sprigDark} />
        ))}
      </Svg>

      <View style={{ position: 'absolute', left: bearLeft, top: bearTop, width: bearW, height: bearW }} pointerEvents="none">
        <Bob on={pose !== 'sleep'}>
          <Image source={POSES[pose]} style={{ width: bearW, height: bearW }} resizeMode="contain" accessibilityIgnoresInvertColors />
        </Bob>
      </View>

      {bubble ? (
        <View style={[st.bubble, { left: bearLeft + bearW * 0.8, top: bearTop + bearW * 0.06, maxWidth: width - (bearLeft + bearW * 0.8) - 16 }]}>
          <T v="captionStrong" color={c.ink}>
            {bubble}
          </T>
          <View style={st.tail} />
        </View>
      ) : null}

      {children}
    </View>
  );
}

const st = StyleSheet.create({
  bubble: {
    position: 'absolute',
    backgroundColor: c.white,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    boxShadow: '0 4px 14px rgba(20, 30, 20, 0.10)',
  },
  tail: {
    position: 'absolute',
    left: -4,
    bottom: 10,
    width: 10,
    height: 10,
    backgroundColor: c.white,
    transform: [{ rotate: '45deg' }],
    borderRadius: 2,
  },
});
