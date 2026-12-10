import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { tankAt, TankId } from '../core/tank';
import type { Buddy } from './buddy';
import { mix, Phase } from './Pond';
import { night as N } from './tokens';

const native = Platform.OS !== 'web';

/**
 * 우파의 수조 물건 (v8). 직접 그린 SVG, 그림자·그라데이션 없이 면 몇 장으로.
 * 색은 친구 색과 섞어서 수조마다 조금씩 다르고, 밤에는 물빛으로 가라앉는다.
 */
type Pal = ReturnType<typeof palette>;
function palette(b: Buddy, dark: boolean, shade: string = N.bottom) {
  const t = (col: string, k = 0.42) => (dark ? mix(col, shade, k) : col);
  const rock = mix(b.tint, '#8E8AA4', 0.46);
  return {
    rock: t(rock),
    rockLight: t(mix(rock, '#FFFFFF', 0.38)),
    rockDeep: t(mix(rock, '#4E4A66', 0.34)),
    hole: dark ? '#1A1C3A' : mix(b.tint, '#4A4566', 0.5),
    accent: t(mix(b.body, '#FFFFFF', 0.12)),
    moss: t('#8CC293'),
    mossDeep: t('#6AA676'),
    mossLight: t('#BFE3BE'),
    shell: t('#FFE6DA', 0.3),
    shellLine: t('#F2B9A2', 0.3),
    clam: t('#DDD2F3', 0.3),
    clamDeep: t('#B9A6DF', 0.3),
    pearl: '#FFFFFF',
    pearlShade: '#E9E1F7',
    fishA: t('#FFB283', 0.25),
    fishB: t('#8CC6F2', 0.25),
    glint: dark ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.55)',
    bubble: dark ? 'rgba(255,255,255,0.45)' : '#FFFFFF',
  };
}

/** 물건 하나: 바닥 가운데가 (0,0), 위가 -y. box = [왼, 위, 폭, 높이] */
const BOX: Record<Exclude<TankId, 'fish'>, [number, number, number, number]> = {
  pebble: [-22, -16, 44, 17],
  bubbler: [-14, -34, 28, 35],
  shell: [-18, -23, 36, 24],
  moss: [-14, -25, 28, 26],
  cave: [-37, -40, 74, 41],
  clam: [-23, -38, 46, 39],
};

function ItemArt({ id, p }: { id: Exclude<TankId, 'fish'>; p: Pal }) {
  switch (id) {
    case 'pebble':
      return (
        <G>
          <Ellipse cx={-9} cy={-6.5} rx={11} ry={7} fill={p.rock} />
          <Ellipse cx={-12} cy={-9.5} rx={4.5} ry={2} fill={p.glint} />
          <Ellipse cx={9} cy={-5} rx={9} ry={5.5} fill={p.rockLight} />
          <Ellipse cx={1} cy={-3.4} rx={5.6} ry={3.6} fill={p.accent} />
          <Ellipse cx={0} cy={-4.6} rx={2.2} ry={1} fill={p.glint} />
        </G>
      );
    case 'bubbler':
      return (
        <G>
          <Ellipse cx={0} cy={-6} rx={12.5} ry={6.5} fill={p.rock} />
          <Ellipse cx={-4} cy={-9} rx={5} ry={1.8} fill={p.glint} />
          <Ellipse cx={1} cy={-11.4} rx={2.6} ry={1} fill={p.hole} opacity={0.6} />
          <Circle cx={1.5} cy={-16.5} r={2.6} fill={p.glint} stroke={p.bubble} strokeWidth={1.2} />
          <Circle cx={-1} cy={-23} r={3.2} fill={p.glint} stroke={p.bubble} strokeWidth={1.2} />
          <Circle cx={2.5} cy={-30.5} r={2.4} fill={p.glint} stroke={p.bubble} strokeWidth={1.2} />
        </G>
      );
    case 'shell':
      return (
        <G>
          <Path d="M-16 -3C-18 -14 -9 -22 0 -22C9 -22 18 -14 16 -3Z" fill={p.shell} />
          <Path d="M0 -3V-21M-5 -3L-9 -19M5 -3L9 -19M-9 -3L-15 -12M9 -3L15 -12" stroke={p.shellLine} strokeWidth={1.6} strokeLinecap="round" />
          <Path d="M-6 0H6L4 -4H-4Z" fill={p.shellLine} />
        </G>
      );
    case 'moss':
      return (
        <G>
          <Circle cx={0} cy={-12} r={12} fill={p.moss} />
          <Circle cx={-4} cy={-16} r={5} fill={p.mossLight} opacity={0.75} />
          {[
            [5, -7],
            [-6, -6],
            [7, -15],
            [0, -4],
            [-8, -13],
            [3, -20],
          ].map(([x, y], i) => (
            <Circle key={i} cx={x} cy={y} r={1.4} fill={p.mossDeep} />
          ))}
        </G>
      );
    case 'cave':
      return (
        <G>
          <Path d="M-35 0C-37 -24 -21 -39 0 -39C21 -39 37 -24 35 0Z" fill={p.rock} />
          <Path d="M-27 -20C-22 -31 -12 -35 -2 -35" stroke={p.glint} strokeWidth={3} strokeLinecap="round" fill="none" />
          <Path d="M-14 0C-14 -13 -8 -20 0 -20C8 -20 14 -13 14 0Z" fill={p.hole} />
          <Ellipse cx={22} cy={-9} rx={5} ry={3} fill={p.rockLight} />
          <Path d="M-20 -36C-16 -42 -6 -42 -3 -38C-9 -35 -16 -35 -20 -36Z" fill={p.moss} />
          <Path d="M8 -39C12 -44 20 -42 22 -37C16 -36 11 -37 8 -39Z" fill={p.mossLight} />
        </G>
      );
    case 'clam':
      return (
        <G>
          <Circle cx={0} cy={-15} r={15} fill="#FFFFFF" opacity={0.35} />
          <Path d="M-19 -13C-19 -30 -7 -37 0 -37C7 -37 19 -30 19 -13Z" fill={p.clamDeep} />
          <Path d="M0 -14V-35M-8 -14L-12 -31M8 -14L12 -31" stroke={p.clam} strokeWidth={1.6} strokeLinecap="round" opacity={0.7} />
          <Circle cx={0} cy={-13} r={7} fill={p.pearlShade} />
          <Circle cx={-0.8} cy={-13.8} r={5.8} fill={p.pearl} />
          <Ellipse cx={-2.6} cy={-16} rx={2} ry={1.3} fill="#FFFFFF" />
          <Path d="M-22 -12C-19 -1 19 -1 22 -12C12 -8 -12 -8 -22 -12Z" fill={p.clam} />
          <Path d="M-10 -6.5L-11 -2.5M0 -5.5V-1M10 -6.5L11 -2.5" stroke={p.clamDeep} strokeWidth={1.4} strokeLinecap="round" />
        </G>
      );
  }
}

/** 물건을 SVG 하나로 (크기 k배) */
export function TankItemArt({ id, buddy, k = 1, dark = false, shade }: { id: Exclude<TankId, 'fish'>; buddy: Buddy; k?: number; dark?: boolean; shade?: string }) {
  const [x, y, w, h] = BOX[id];
  return (
    <Svg width={w * k} height={h * k} viewBox={`${x} ${y} ${w} ${h}`}>
      <ItemArt id={id} p={palette(buddy, dark, shade)} />
    </Svg>
  );
}

function FishArt({ color, eye }: { color: string; eye: string }) {
  return (
    <Svg width={26} height={14} viewBox="-13 -7 26 14">
      <Path d="M5 0L12 -5.5V5.5Z" fill={color} />
      <Ellipse cx={-2} cy={0} rx={9} ry={5.6} fill={color} />
      <Path d="M-1 -5C1 -8 4 -8 5 -5Z" fill={color} />
      <Circle cx={-6.5} cy={-1} r={1.3} fill={eye} />
    </Svg>
  );
}

/** 물고기 한 마리: 왼쪽에서 오른쪽으로 갔다가 돌아서 온다 */
function Fish({ x0, x1, y, dur, delay, color, eye, k }: { x0: number; x1: number; y: number; dur: number; delay: number; color: string; eye: string; k: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const ease = Easing.inOut(Easing.sin);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: dur, easing: ease, useNativeDriver: native }),
        Animated.timing(v, { toValue: 2, duration: dur, easing: ease, useNativeDriver: native }),
      ]),
    );
    const t = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(t);
      loop.stop();
    };
  }, [v, dur, delay]);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: x0 - 13,
        top: y - 7,
        transform: [
          { translateX: v.interpolate({ inputRange: [0, 1, 2], outputRange: [0, x1 - x0, 0] }) },
          { translateY: v.interpolate({ inputRange: [0, 0.5, 1, 1.5, 2], outputRange: [0, -5, 0, 4, 0] }) },
          // 그림은 왼쪽을 본다: 오른쪽으로 갈 땐 뒤집기
          { scaleX: v.interpolate({ inputRange: [0, 0.97, 1.03, 1.97, 2], outputRange: [-k, -k, k, k, -k] }) },
          { scaleY: k },
        ],
      }}
    >
      <FishArt color={color} eye={eye} />
    </Animated.View>
  );
}

/** 기포돌에서 올라가는 작은 물방울 */
function Rise({ x, y, top, delay, dark }: { x: number; y: number; top: number; delay: number; dark: boolean }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(v, { toValue: 1, duration: 2600, easing: Easing.in(Easing.quad), useNativeDriver: native }),
        Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: native }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v, delay]);
  const s = 7 + (delay % 3);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: x - s / 2,
        top: y - s,
        width: s,
        height: s,
        borderRadius: s / 2,
        borderWidth: 1,
        borderColor: dark ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.95)',
        backgroundColor: dark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.45)',
        opacity: v.interpolate({ inputRange: [0, 0.1, 0.8, 1], outputRange: [0, 1, 1, 0] }),
        transform: [
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, top - y] }) },
          { translateX: v.interpolate({ inputRange: [0, 0.3, 0.6, 1], outputRange: [0, 3, -2, 2] }) },
        ],
      }}
    />
  );
}

/** 새로 생긴 물건: 톡 하고 나타나며 반짝 고리 */
function Pop({ fresh, delay, children, w, h }: { fresh: boolean; delay: number; children: React.ReactNode; w: number; h: number }) {
  const v = useRef(new Animated.Value(fresh ? 0 : 1)).current;
  const ring = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!fresh) return;
    const t = setTimeout(() => {
      Animated.parallel([
        Animated.spring(v, { toValue: 1, friction: 4.5, tension: 120, useNativeDriver: native }),
        Animated.timing(ring, { toValue: 1, duration: 1100, easing: Easing.out(Easing.cubic), useNativeDriver: native }),
      ]).start();
    }, delay);
    return () => clearTimeout(t);
  }, [fresh, delay, v, ring]);
  const R = Math.max(w, h) * 1.1;
  return (
    <>
      {fresh ? (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: w / 2 - R / 2,
            top: h / 2 - R / 2,
            width: R,
            height: R,
            borderRadius: R / 2,
            borderWidth: 2,
            borderColor: '#FFFFFF',
            opacity: ring.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.95, 0] }),
            transform: [{ scale: ring.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1.5] }) }],
          }}
        />
      ) : null}
      <Animated.View style={{ opacity: v.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }), transform: [{ translateY: (h * 0.5) as number }, { scale: v }, { translateY: (-h * 0.5) as number }] }}>
        {children}
      </Animated.View>
    </>
  );
}

/** 수조 속 자리: 가로·바닥(카드 비율)·크기. 우파(오른쪽)와 숫자(왼쪽 위)를 피해 왼쪽 아래에 앞뒤 두 줄로 */
const SPOT: Record<Exclude<TankId, 'fish'>, { x: number; y: number; s: number }> = {
  cave: { x: 0.185, y: 0.915, s: 1.4 },
  bubbler: { x: 0.475, y: 0.925, s: 1.4 },
  pebble: { x: 0.105, y: 0.975, s: 1.4 },
  shell: { x: 0.255, y: 0.978, s: 1.4 },
  clam: { x: 0.39, y: 0.982, s: 1.4 },
  moss: { x: 0.925, y: 0.975, s: 1.35 },
};
/** 그리는 순서 (뒤 → 앞) */
const ORDER: Exclude<TankId, 'fish'>[] = ['cave', 'bubbler', 'pebble', 'shell', 'clam', 'moss'];

/**
 * 수조 물건 층. 참은 날 합계(kept)만으로 정해진다.
 * from 보다 뒤에 생긴 물건은 delay 뒤에 톡 나타난다 (오늘 막 생긴 것).
 */
export function TankLayer({
  buddy,
  width,
  height,
  phase = 'day',
  kept,
  from,
  delay = 1200,
  shade,
}: {
  buddy: Buddy;
  width: number;
  height: number;
  phase?: Phase;
  kept: number;
  from?: number;
  delay?: number;
  /** 밤에 물건이 가라앉는 물 색 (Pond 의 water.bottom 과 맞춤) */
  shade?: string;
}) {
  const dark = phase === 'night';
  const p = palette(buddy, dark, shade);
  const k = width / 358;
  const have = new Set(tankAt(kept).map((t) => t.id));
  const fresh = new Set(tankAt(kept).filter((t) => from !== undefined && t.day > from).map((t) => t.id));
  const W = width;
  const H = height;
  const bub = SPOT.bubbler;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }}>
      {have.has('bubbler') ? [0, 800, 1600, 2300].map((d) => <Rise key={d} x={bub.x * W} y={bub.y * H - 30 * k * bub.s} top={H * 0.3} delay={d} dark={dark} />) : null}
      {ORDER.filter((id) => have.has(id)).map((id) => {
        const [, , w0, h0] = BOX[id];
        const ks = k * SPOT[id].s;
        const w = w0 * ks;
        const h = h0 * ks;
        return (
          <View key={id} style={{ position: 'absolute', left: SPOT[id].x * W - w / 2, top: SPOT[id].y * H - h, width: w, height: h }}>
            <Pop fresh={fresh.has(id)} delay={delay} w={w} h={h}>
              <TankItemArt id={id} buddy={buddy} k={ks} dark={dark} shade={shade} />
            </Pop>
          </View>
        );
      })}
      {have.has('fish') ? (
        <View style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }}>
          <Pop fresh={fresh.has('fish')} delay={delay} w={W * 0.4} h={H * 0.2}>
            <View style={{ width: W, height: H }}>
              <Fish x0={W * 0.08} x1={W * 0.4} y={H * 0.62} dur={5200} delay={0} color={p.fishA} eye={dark ? '#1A1C3A' : '#3D3A4F'} k={k * 1.4} />
              <Fish x0={W * 0.12} x1={W * 0.36} y={H * 0.72} dur={6400} delay={700} color={p.fishB} eye={dark ? '#1A1C3A' : '#3D3A4F'} k={k * 1.15} />
            </View>
          </Pop>
        </View>
      ) : null}
    </View>
  );
}

/** 칸·알약에 쓰는 한 가지 색 그림 (24×24). cut 은 바탕색: 무늬를 파낼 때 */
export function TankGlyph({ id, size = 20, color, cut }: { id: TankId; size?: number; color: string; cut?: string }) {
  const sw = 1.5;
  let body: React.ReactNode;
  switch (id) {
    case 'pebble':
      body = (
        <>
          <Ellipse cx={9.5} cy={14.5} rx={6.5} ry={4.6} fill={color} />
          <Ellipse cx={17} cy={16.2} rx={4.4} ry={3.2} fill={color} />
          <Ellipse cx={13} cy={8.6} rx={3.2} ry={2.4} fill={color} />
        </>
      );
      break;
    case 'bubbler':
      body = (
        <>
          <Rect x={6} y={14} width={12} height={6.5} rx={3.2} fill={color} />
          <Circle cx={12} cy={9.6} r={2.1} fill={color} />
          <Circle cx={14.6} cy={4.8} r={1.5} fill={color} />
        </>
      );
      break;
    case 'shell':
      body = (
        <>
          <Path d="M4.5 17C4 10.5 7.8 5 12 5s8 5.5 7.5 12z" fill={color} />
          <Path d="M10 17h4l-.6 2.5h-2.8z" fill={color} />
          {cut ? <Path d="M12 16.5V8M8.6 16.5 7.4 10M15.4 16.5l1.2-6.5" stroke={cut} strokeWidth={sw} strokeLinecap="round" /> : null}
        </>
      );
      break;
    case 'moss':
      body = (
        <>
          <Circle cx={12} cy={12.5} r={7.5} fill={color} />
          {cut
            ? [
                [9.5, 10.5],
                [14.5, 11.5],
                [11.5, 15.5],
              ].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={1.1} fill={cut} />)
            : null}
        </>
      );
      break;
    case 'fish':
      body = (
        <>
          <Path d="M15.5 12l5.5-4.5v9z" fill={color} />
          <Ellipse cx={10.5} cy={12} rx={7} ry={4.6} fill={color} />
          {cut ? <Circle cx={7.2} cy={11.2} r={1.1} fill={cut} /> : null}
        </>
      );
      break;
    case 'cave':
      body = <Path d="M3.5 19.5C3.5 10 7.5 5 12 5s8.5 5 8.5 14.5H15c0-3.6-1.2-6-3-6s-3 2.4-3 6z" fill={color} />;
      break;
    case 'clam':
      body = (
        <>
          <Path d="M5.2 10.4C4.6 5.2 8.4 2.6 12.6 3.2c3.8.6 6.6 3.4 6.4 7.2z" fill={color} />
          <Path d="M3.5 13c1 6.6 16 6.6 17 0z" fill={color} />
          <Circle cx={12} cy={11.6} r={3.3} fill={color} stroke={cut ?? 'none'} strokeWidth={cut ? 1.5 : 0} />
        </>
      );
      break;
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {body}
    </Svg>
  );
}
