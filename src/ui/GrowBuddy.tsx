import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, Platform, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import type { BuddyId } from '../core/buddy';
import { Growth, growthAt } from '../core/growth';
import { BUDDY } from './buddy';
import { Frond, GROW_ART } from './growArt';

const native = Platform.OS !== 'web';
const C = 600; // 그림 캔버스

type Num = number | Animated.AnimatedInterpolation<number>;
type Deg = string | Animated.AnimatedInterpolation<string>;

/** 꼬리 (뿌리 0,0 에서 오른쪽 아래로, 끝이 말려 올라감). 바깥은 아가미 색, 안은 몸 색 */
const TAIL_OUT = 'M-50 -44C30 -52 116 -34 166 8C192 30 198 62 180 78C166 90 146 84 146 70C146 54 132 44 112 42C76 38 10 48 -50 56Z';
const TAIL_IN = 'M-50 -38C30 -45 112 -28 158 10C180 28 186 54 174 66C166 74 154 72 154 62C154 46 138 34 114 32C76 28 10 36 -50 44Z';

/**
 * 100일 동안 자라는 우파. 원래 그림을 층으로 나눠서(몸·아가미 가닥·진주빛) 참은 날에 따라 키운다.
 * from 을 주면 그 날 모습에서 day 모습으로 부드럽게 자란다 (오늘도 참았어 직후 등).
 */
export function GrowBuddy({
  buddy,
  day,
  size,
  from,
  duration = 1100,
  onGrown,
}: {
  buddy: BuddyId;
  day: number;
  size: number;
  from?: number;
  duration?: number;
  onGrown?: () => void;
}) {
  const art = GROW_ART[buddy] ?? GROW_ART.pink;
  const k = size / C;
  const t = useRef(new Animated.Value(1)).current;
  /** 어제 모습 윤곽: 자라는 동안 보였다가 다 자란 뒤 천천히 사라짐 */
  const ghost = useRef(new Animated.Value(1)).current;
  const shown = useRef(from ?? day);
  const [pair, setPair] = useState<[Growth, Growth]>(() => [growthAt(from ?? day, buddy), growthAt(day, buddy)]);
  const animating = pair[0] !== pair[1];
  const done = useRef(onGrown);
  done.current = onGrown;

  useEffect(() => {
    const start = shown.current;
    const a = growthAt(start, buddy);
    const b = growthAt(day, buddy);
    shown.current = day;
    if (start === day || a.day === b.day) {
      setPair([b, b]);
      t.setValue(1);
      return;
    }
    setPair([a, b]);
    t.setValue(0);
    ghost.setValue(0);
    const anim = Animated.timing(t, { toValue: 1, duration, easing: Easing.inOut(Easing.cubic), useNativeDriver: native });
    const fade = Animated.timing(ghost, { toValue: 1, duration: duration * 1.8, easing: Easing.linear, useNativeDriver: native });
    anim.start(({ finished }) => {
      if (finished) done.current?.();
    });
    // 앞으로 넘길 때만 (어제보다 자란 만큼 보이게)
    if (b.day > a.day) fade.start();
    else ghost.setValue(1);
    return () => {
      anim.stop();
      fade.stop();
    };
  }, [day, buddy, duration, t, ghost]);

  const [A, B] = pair;
  const num = (f: (g: Growth) => number): Num => (animating ? t.interpolate({ inputRange: [0, 1], outputRange: [f(A), f(B)] }) : f(B));
  const deg = (f: (g: Growth) => number): Deg => (animating ? t.interpolate({ inputRange: [0, 1], outputRange: [`${f(A)}deg`, `${f(B)}deg`] }) : `${f(B)}deg`);
  // 자라는 동안 아가미에 잠깐 번지는 옅은 빛, 몸은 살짝 '쑥'
  const shimmer = animating ? t.interpolate({ inputRange: [0, 0.45, 1], outputRange: [0, 0.32, 0] }) : 0;
  const bump = animating ? t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.035, 1] }) : 1;
  // 아가미가 '쭉' 펴졌다가 제자리로 (하루치 차이가 작아도 자라는 게 느껴지게)
  const stretch = animating ? t.interpolate({ inputRange: [0, 0.55, 1], outputRange: [1, 1.07, 1] }) : 1;

  /** 캔버스 좌표 p 를 기준점으로 ops 를 적용하는 transform (RN 기본 기준점은 가운데) */
  const about = (p: [number, number], ops: object[]) => {
    const dx = (p[0] - C / 2) * k;
    const dy = (p[1] - C / 2) * k;
    return [{ translateX: dx }, { translateY: dy }, ...ops, { translateX: -dx }, { translateY: -dy }];
  };

  const layer = { position: 'absolute' as const, left: 0, top: 0, width: size, height: size };

  const frondStyle = (f: Frond, extra?: { between: number; grow: (g: Growth) => number }, at?: Growth) => {
    const axis = (Math.atan2(f.tip[1] - f.root[1], f.tip[0] - f.root[0]) * 180) / Math.PI;
    const side = f.side === 'l' ? 1 : -1;
    const mid = (f.of - 1) / 2 || 1;
    const s = extra ? extra.between : (f.order - (f.of - 1) / 2) / mid; // 위 -1 … 아래 +1
    const rot = (g: Growth) => side * (g.gillLift - g.gillSpread * s) + axis + (extra ? side * 4 : 0);
    const len = (g: Growth) => g.gillLen * (extra ? 0.78 * extra.grow(g) : 1);
    const wid = (g: Growth) => g.gillWidth * (extra ? 0.82 : 1);
    if (at) return about(f.root, [{ rotate: `${rot(at)}deg` }, { scaleX: len(at) }, { scaleY: wid(at) }, { rotate: `${-axis}deg` }]);
    const sx = animating ? Animated.multiply(num(len) as Animated.AnimatedInterpolation<number>, stretch as Animated.AnimatedInterpolation<number>) : num(len);
    return about(f.root, [{ rotate: deg(rot) }, { scaleX: sx }, { scaleY: num(wid) }, { rotate: `${-axis}deg` }]);
  };

  /** 가닥 하나: 그림 + 아기 때 연한 색 + 진주빛 + 끝의 작은 진주 */
  const frondLayers = (f: Frond, extra = false) => {
    const u = [f.tip[0] - f.root[0], f.tip[1] - f.root[1]];
    const L = Math.hypot(u[0], u[1]) || 1;
    // 진주는 끝에서 조금 안쪽 (가닥 굵기 안)
    const cx = f.tip[0] - (u[0] / L) * 13;
    const cy = f.tip[1] - (u[1] / L) * 13;
    const R = extra ? 6 : 7.5;
    const pearlOpacity = animating ? Animated.add(num((g) => g.pearlGill) as Animated.AnimatedInterpolation<number>, shimmer as Animated.AnimatedInterpolation<number>) : B.pearlGill;
    return (
      <>
        <Image source={f.img} style={layer} resizeMode="contain" />
        <Animated.Image source={f.soft} style={[layer, { opacity: num((g) => g.gillPale) }]} resizeMode="contain" />
        <Animated.Image source={f.pearl} style={[layer, { opacity: pearlOpacity }]} resizeMode="contain" />
        <Animated.View style={[layer, { opacity: num((g) => g.pearlTip) }]}>
          <Svg width={size} height={size} viewBox={`0 0 ${C} ${C}`}>
            <Circle cx={cx} cy={cy} r={R} fill="#FFFFFF" opacity={0.92} />
            <Circle cx={cx} cy={cy} r={R} fill="none" stroke="#D9CCF0" strokeWidth={1.6} />
            <Circle cx={cx - R * 0.32} cy={cy - R * 0.32} r={R * 0.3} fill="#FFFFFF" />
          </Svg>
        </Animated.View>
      </>
    );
  };

  const fronds = art.fronds;
  const extras = useMemo(() => {
    // 위 가닥과 가운데 가닥 사이(30일~), 가운데와 아래 사이(50일~)에 새 가닥. 가운데 가닥 그림을 씀
    const out: { f: Frond; between: number; grow: (g: Growth) => number; key: string }[] = [];
    for (const side of ['l', 'r'] as const) {
      const same = fronds.filter((f) => f.side === side);
      const midF = same[Math.floor(same.length / 2)];
      if (!midF) continue;
      out.push({ f: midF, between: -0.5, grow: (g) => g.gillExtra, key: `${side}a` });
      out.push({ f: midF, between: 0.5, grow: (g) => g.gillExtra2, key: `${side}b` });
    }
    return out;
  }, [fronds]);

  const figure = about(art.feet, [{ scale: bump }, { scaleX: num((g) => g.size * g.stretchX) }, { scaleY: num((g) => g.size * g.stretchY) }]);
  const showGhost = animating && B.day > A.day;
  const ghostFigure = about(art.feet, [{ scaleX: A.size * A.stretchX }, { scaleY: A.size * A.stretchY }]);
  const b = BUDDY[buddy] ?? BUDDY.pink;

  return (
    <View style={{ width: size, height: size }} pointerEvents="none" accessibilityLabel={`${b.name}, ${B.day}일째 모습`}>
      <Animated.View style={[layer, { transform: figure as never }]}>
        <Animated.Image source={art.halo} style={[layer, { opacity: num((g) => g.glow) }]} resizeMode="contain" />
        {art.tail ? (
          <Animated.View style={[layer, { opacity: num((g) => (g.tail > 0 ? 1 : 0)), transform: about(art.tail, [{ rotate: deg((g) => g.tailCurl) }, { scale: num((g) => g.tail * 0.85) }]) as never }]}>
            <Svg width={size} height={size} viewBox={`0 0 ${C} ${C}`}>
              <Path d={TAIL_OUT} fill={art.deepColor} transform={`translate(${art.tail[0]} ${art.tail[1]})`} />
              <Path d={TAIL_IN} fill={art.bodyColor} transform={`translate(${art.tail[0]} ${art.tail[1]})`} />
            </Svg>
          </Animated.View>
        ) : null}
        {extras.map((x) => (
          <Animated.View key={x.key} style={[layer, { opacity: num((g) => (x.grow(g) > 0 ? 1 : 0)), transform: frondStyle(x.f, x) as never }]}>
            {frondLayers(x.f, true)}
          </Animated.View>
        ))}
        {fronds.map((f, i) => (
          <Animated.View key={i} style={[layer, { transform: frondStyle(f) as never }]}>
            {frondLayers(f)}
          </Animated.View>
        ))}
        <Image source={art.body} style={layer} resizeMode="contain" />
        <Animated.Image source={art.bodyPearl} style={[layer, { opacity: num((g) => g.pearlBody) }]} resizeMode="contain" />
      </Animated.View>
      {showGhost ? (
        <Animated.View
          style={[layer, { opacity: ghost.interpolate({ inputRange: [0, 0.08, 0.62, 1], outputRange: [0, 0.95, 0.95, 0] }), transform: ghostFigure as never }]}
        >
          {extras
            .filter((x) => x.grow(A) > 0)
            .map((x) => (
              <View key={x.key} style={[layer, { transform: frondStyle(x.f, x, A) as never }]}>
                <Image source={x.f.line} style={layer} resizeMode="contain" />
              </View>
            ))}
          {fronds.map((f, i) => (
            <View key={i} style={[layer, { transform: frondStyle(f, undefined, A) as never }]}>
              <Image source={f.line} style={layer} resizeMode="contain" />
            </View>
          ))}
        </Animated.View>
      ) : null}
    </View>
  );
}

