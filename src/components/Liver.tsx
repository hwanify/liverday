import { ReactNode, useEffect, useRef } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import type { LiverLevel } from '../lib/stats';
import { colors } from '../lib/theme';
import { FILL_D, OUTLINE_D } from './liverPaths';

export type LiverMood = LiverLevel | 'hangover';

const INK = colors.ink;
const PAPER = colors.white;

/** 쉬는 날이 쌓일수록 혈색이 돌아온다 */
const FILL: Record<string, string> = {
  '0': '#E9B4A8',
  '1': '#EE9C88',
  '2': '#F07E68',
  '3': '#EF6851',
  '4': '#EF5A44',
  hangover: '#E9B4A8',
};

const line = {
  stroke: INK,
  strokeWidth: 3.4,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  fill: 'none',
};

function star(cx: number, cy: number, r: number) {
  return `M${cx} ${cy - r} Q${cx} ${cy} ${cx + r} ${cy} Q${cx} ${cy} ${cx} ${cy + r} Q${cx} ${cy} ${cx - r} ${cy} Q${cx} ${cy} ${cx} ${cy - r} Z`;
}

function Hand({ x, y }: { x: number; y: number }) {
  return <Circle cx={x} cy={y} r={3.8} fill={INK} />;
}

function Cheeks({ n = 3 }: { n?: number }) {
  const xs = [89, 94, 99].slice(0, n);
  return (
    <G stroke="#A8322A" strokeWidth={2} strokeLinecap="round">
      {xs.map((x) => (
        <Path key={`l${x}`} d={`M${x} 119 l3 -6`} />
      ))}
      {xs.map((x) => (
        <Path key={`r${x}`} d={`M${x + 48} 119 l3 -6`} />
      ))}
    </G>
  );
}

function Face({ mood }: { mood: LiverMood }) {
  switch (mood) {
    case 0:
      return (
        <G>
          <Path d="M100 99 Q106 96 112 99 M125 99 Q131 96 137 99" {...line} strokeWidth={2.6} />
          <Ellipse cx={106} cy={102.5} rx={2.6} ry={2} fill={INK} />
          <Ellipse cx={131} cy={102.5} rx={2.6} ry={2} fill={INK} />
          <Path d="M101 108.5 Q106 111 111 108.5 M126 108.5 Q131 111 136 108.5" stroke="#7E7290" strokeWidth={2} fill="none" strokeLinecap="round" />
          <Path d="M112 118 Q115.5 115 119 118 Q122.5 121 126 118" {...line} strokeWidth={2.8} />
        </G>
      );
    case 1:
      return (
        <G>
          <Path d="M101 96.5 Q106 94.5 111 96.5 M126 96.5 Q131 94.5 136 96.5" {...line} strokeWidth={2.2} />
          <Ellipse cx={106} cy={102} rx={3} ry={4.2} fill={INK} />
          <Ellipse cx={131} cy={102} rx={3} ry={4.2} fill={INK} />
          <Path d="M114 115 Q119 119.5 124 115" {...line} strokeWidth={2.8} />
          <Cheeks n={2} />
        </G>
      );
    case 2:
      return (
        <G>
          <Ellipse cx={106} cy={102} rx={3.3} ry={4.7} fill={INK} />
          <Ellipse cx={131} cy={102} rx={3.3} ry={4.7} fill={INK} />
          <Path d="M112 114 Q119 121 126 114" {...line} strokeWidth={3} />
          <Cheeks />
        </G>
      );
    case 3:
      return (
        <G>
          <Ellipse cx={106} cy={101} rx={4} ry={5.4} fill={INK} />
          <Ellipse cx={131} cy={101} rx={4} ry={5.4} fill={INK} />
          <Circle cx={107.4} cy={99.2} r={1.4} fill={PAPER} />
          <Circle cx={132.4} cy={99.2} r={1.4} fill={PAPER} />
          <Path d="M110 112 Q119 127 128 112 Z" fill={INK} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
          <Ellipse cx={119} cy={119.5} rx={3.4} ry={2} fill="#F59A8A" />
          <Cheeks />
        </G>
      );
    case 4:
      return (
        <G>
          <Path d="M100 104 Q106 96 112 104 M125 104 Q131 96 137 104" {...line} strokeWidth={3.2} />
          <Path d="M110 112 Q119 127 128 112 Z" fill={INK} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
          <Ellipse cx={119} cy={119.5} rx={3.4} ry={2} fill="#F59A8A" />
          <Cheeks />
        </G>
      );
    case 'hangover':
      return (
        <G>
          <Path d="M100 102 Q106 107.5 112 102 M125 102 Q131 107.5 137 102" {...line} strokeWidth={3} />
          <Path d="M114 116 Q119 119.5 124 116" {...line} strokeWidth={2.8} />
          <Cheeks n={2} />
        </G>
      );
  }
}

function Limbs({ mood }: { mood: LiverMood }) {
  const legs = (
    <Path
      d="M100 156 Q98 165 99.5 174 M92 175.5 Q98.5 172.5 105.5 175 M130 155 Q133 164 132 173 M126 174 Q132.5 171.5 139.5 174.5"
      {...line}
    />
  );
  let arms: ReactNode;
  if (mood === 0) {
    arms = (
      <>
        <Path d="M33 124 Q26 134 24 146 M182 118 Q188 130 189 142" {...line} />
        <Hand x={23.5} y={148.5} />
        <Hand x={189} y={145} />
      </>
    );
  } else if (mood === 1) {
    arms = (
      <>
        <Path d="M33 124 Q24 131 20 141 M182 118 Q192 126 196 136" {...line} />
        <Hand x={19.5} y={143.5} />
        <Hand x={197} y={138.5} />
      </>
    );
  } else if (mood === 2) {
    arms = (
      <>
        <Path d="M33 124 Q24 131 20 141 M181 98 Q192 88 195 74" {...line} />
        <Path d="M204 63 Q209 68 207 75 M210 57 Q217 65 214 76" {...line} strokeWidth={2.2} />
        <Hand x={19.5} y={143.5} />
        <Hand x={195.5} y={71} />
      </>
    );
  } else if (mood === 3 || mood === 4) {
    arms = (
      <>
        <Path d="M36 104 Q24 94 21 80 M181 98 Q192 88 195 74" {...line} />
        <Hand x={20.5} y={77} />
        <Hand x={195.5} y={71} />
        {mood === 3 ? (
          <Path d="M10 70 Q6 78 9 86 M204 63 Q209 68 207 75 M210 57 Q217 65 214 76" {...line} strokeWidth={2.2} />
        ) : null}
      </>
    );
  } else {
    // 해장 모드: 꿀물 한 잔
    arms = (
      <>
        <Path d="M33 124 Q24 131 20 141 M182 112 Q192 118 194 127" {...line} />
        <Hand x={19.5} y={143.5} />
        <Path d="M193 121 Q190 115 193 109 M201 121 Q198 115 201 109" stroke={INK} strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.6} />
        <Path d="M208 133 Q215 133 215 138 Q215 143 208 143" {...line} strokeWidth={2.4} />
        <Rect x={186} y={127} width={22} height={21} rx={4} fill={PAPER} stroke={INK} strokeWidth={2.4} />
        <Rect x={189} y={130} width={16} height={4} rx={2} fill={colors.sun} />
        <Hand x={194} y={130} />
      </>
    );
  }
  return (
    <G>
      {legs}
      {arms}
    </G>
  );
}

function Extras({ mood }: { mood: LiverMood }) {
  if (mood === 0) {
    return <Path d="M152 62 Q158 72 152 76 Q146 72 152 62 Z" fill={colors.sky} stroke={INK} strokeWidth={2} />;
  }
  if (mood === 1) {
    return (
      <G transform="rotate(-28 60 92)">
        <Rect x={46} y={87} width={28} height={10} rx={5} fill={PAPER} stroke={INK} strokeWidth={2} />
        <Path d="M57 88 V96 M63 88 V96" stroke={INK} strokeWidth={1.4} />
      </G>
    );
  }
  if (mood === 4) {
    return (
      <G fill={colors.sun} stroke={INK} strokeWidth={1.6} strokeLinejoin="round">
        <Path d={star(30, 50, 9)} />
        <Path d={star(196, 38, 11)} />
        <Path d={star(206, 128, 7)} />
        <Path d={star(14, 150, 6)} />
        <Path d={star(76, 34, 6)} />
      </G>
    );
  }
  if (mood === 'hangover') {
    return (
      <G transform="rotate(-10 140 52)">
        <Rect x={106} y={42} width={66} height={19} rx={9} fill={colors.sky} stroke={INK} strokeWidth={2.4} />
        <Path d="M122 44 V59 M139 43 V60 M156 44 V59" stroke={INK} strokeWidth={1.6} />
      </G>
    );
  }
  return null;
}

/** 손그림 간 (정지 그림) */
export function LiverArt({ mood, size = 200 }: { mood: LiverMood; size?: number }) {
  const pale = mood === 0 || mood === 'hangover';
  return (
    <Svg width={size} height={(size * 200) / 220} viewBox="0 0 220 200">
      <Path d={FILL_D} transform="translate(4 3)" fill={FILL[String(mood)]} />
      <Path d="M50 92 Q56 82 69 78" stroke={PAPER} strokeWidth={4.5} fill="none" strokeLinecap="round" opacity={pale ? 0.5 : 0.85} />
      <Limbs mood={mood} />
      <Path d={OUTLINE_D} {...line} />
      <Path d="M120 56 Q117.5 62 120.5 68" {...line} strokeWidth={2.6} />
      <Face mood={mood} />
      <Extras mood={mood} />
    </Svg>
  );
}

/** 둥실둥실 떠 있는 간 */
export function Liver({ mood, size = 200, animate = true }: { mood: LiverMood; size?: number; animate?: boolean }) {
  const t = useRef(new Animated.Value(0)).current;
  const lively = mood === 3 || mood === 4;
  const tired = mood === 0 || mood === 'hangover';

  useEffect(() => {
    if (!animate) return;
    const d = tired ? 2200 : lively ? 900 : 1500;
    const cfg = { duration: d, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== 'web' };
    const loop = Animated.loop(
      Animated.sequence([Animated.timing(t, { toValue: 1, ...cfg }), Animated.timing(t, { toValue: 0, ...cfg })]),
    );
    loop.start();
    return () => loop.stop();
  }, [animate, lively, tired, t]);

  const amp = tired ? 2 : lively ? 6 : 3.5;
  const translateY = t.interpolate({ inputRange: [0, 1], outputRange: [0, -amp] });
  const rotate = t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', lively ? '-2deg' : '-0.6deg'] });

  return (
    <View style={{ width: size, height: (size * 200) / 220 }}>
      <Animated.View style={{ transform: [{ translateY }, { rotate }] }}>
        <LiverArt mood={mood} size={size} />
      </Animated.View>
    </View>
  );
}
