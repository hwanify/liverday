import { ReactNode, useEffect, useId, useRef } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { LiverLevel } from '../lib/stats';
import { colors } from '../lib/theme';

export type LiverMood = LiverLevel | 'hangover';

/** 쉬는 날이 쌓일수록 혈색이 돌아온다: [밝은 쪽, 어두운 쪽, 팔다리] */
const TONE: Record<string, [string, string, string]> = {
  '0': ['#F4C9BF', '#E3A094', '#C27E71'],
  '1': ['#FFBDAB', '#F2917E', '#CF6F5E'],
  '2': ['#FFA592', '#FF7B67', '#DA5948'],
  '3': ['#FF937E', '#FF6550', '#D44533'],
  '4': ['#FF8670', '#FF543E', '#CC3725'],
  hangover: ['#F4C9BF', '#E3A094', '#C27E71'],
};

const FACE = '#2B2030';
const BODY =
  'M34 100C30 62 66 40 108 42C127 43 137 51 150 48C178 43 198 60 194 87C190 117 160 148 118 156C76 164 38 138 34 100Z';
const SHADE = 'M42 118C58 146 88 158 118 154C154 148 182 124 191 96C184 128 154 152 116 158C80 163 52 146 42 118Z';

function star(cx: number, cy: number, r: number) {
  return `M${cx} ${cy - r}Q${cx} ${cy} ${cx + r} ${cy}Q${cx} ${cy} ${cx} ${cy + r}Q${cx} ${cy} ${cx - r} ${cy}Q${cx} ${cy} ${cx} ${cy - r}Z`;
}

function Eye({ x, y, r = 5.5 }: { x: number; y: number; r?: number }) {
  return (
    <G>
      <Ellipse cx={x} cy={y} rx={r} ry={r * 1.18} fill={FACE} />
      <Circle cx={x + r * 0.35} cy={y - r * 0.45} r={r * 0.38} fill="#fff" />
    </G>
  );
}

function Blush() {
  return (
    <G fill="#FF7E86" opacity={0.45}>
      <Ellipse cx={86} cy={112} rx={9} ry={5} />
      <Ellipse cx={146} cy={112} rx={9} ry={5} />
    </G>
  );
}

const stroke = { stroke: FACE, strokeWidth: 3.2, strokeLinecap: 'round' as const, fill: 'none' };

function Face({ mood }: { mood: LiverMood }) {
  switch (mood) {
    case 0:
      return (
        <G>
          <Path d="M92 95Q99 92 106 95M126 95Q133 92 140 95" {...stroke} strokeWidth={2.6} />
          <Ellipse cx={99} cy={100} rx={3.4} ry={2.6} fill={FACE} />
          <Ellipse cx={133} cy={100} rx={3.4} ry={2.6} fill={FACE} />
          <Path d="M107 116Q111.5 112.5 116 116Q120.5 119.5 125 116" {...stroke} strokeWidth={2.8} />
        </G>
      );
    case 1:
      return (
        <G>
          <Eye x={99} y={99} r={4.6} />
          <Eye x={133} y={99} r={4.6} />
          <Path d="M109 113Q116 119 123 113" {...stroke} />
          <Blush />
        </G>
      );
    case 2:
      return (
        <G>
          <Eye x={99} y={98} />
          <Eye x={133} y={98} />
          <Path d="M107 112Q116 122 125 112" {...stroke} />
          <Blush />
        </G>
      );
    case 3:
      return (
        <G>
          <Eye x={99} y={97} r={6.2} />
          <Eye x={133} y={97} r={6.2} />
          <Path d="M105 110Q116 128 127 110Z" fill={FACE} stroke={FACE} strokeWidth={2.4} strokeLinejoin="round" />
          <Ellipse cx={116} cy={118.5} rx={4.2} ry={2.6} fill="#FF8A8A" />
          <Blush />
        </G>
      );
    case 4:
      return (
        <G>
          <Path d="M91 100Q99 90 107 100M125 100Q133 90 141 100" {...stroke} strokeWidth={3.6} />
          <Path d="M105 110Q116 128 127 110Z" fill={FACE} stroke={FACE} strokeWidth={2.4} strokeLinejoin="round" />
          <Ellipse cx={116} cy={118.5} rx={4.2} ry={2.6} fill="#FF8A8A" />
          <Blush />
        </G>
      );
    case 'hangover':
      return (
        <G>
          <Path d="M92 98Q99 104 106 98M126 98Q133 104 140 98" {...stroke} />
          <Path d="M110 115Q116 119 122 115" {...stroke} strokeWidth={2.8} />
          <Blush />
        </G>
      );
  }
}

function Limbs({ mood, color }: { mood: LiverMood; color: string }) {
  const limb = { stroke: color, strokeWidth: 7, strokeLinecap: 'round' as const, fill: 'none' };
  const legs = (
    <G>
      <Path d="M98 152L97 170M132 151L134 169" {...limb} />
      <Ellipse cx={94} cy={172} rx={9} ry={5} fill={color} />
      <Ellipse cx={138} cy={171} rx={9} ry={5} fill={color} />
    </G>
  );
  let arms: ReactNode;
  if (mood === 0) {
    arms = <Path d="M40 118Q30 130 28 142M188 112Q196 126 197 138" {...limb} />;
  } else if (mood === 1 || mood === 'hangover') {
    arms = <Path d="M40 118Q28 126 23 136M188 110Q198 118 202 128" {...limb} />;
  } else if (mood === 2) {
    arms = <Path d="M40 118Q28 126 23 136M189 90Q200 78 202 64" {...limb} />;
  } else {
    arms = <Path d="M42 96Q28 86 24 70M189 90Q200 78 202 62" {...limb} />;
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
    return <Path d="M160 58Q167 69 160 74Q153 69 160 58Z" fill="#9FD3EA" />;
  }
  if (mood === 1) {
    return (
      <G transform="rotate(-24 66 80)">
        <Rect x={52} y={74} width={30} height={12} rx={6} fill="#FFE9C9" />
        <Rect x={62} y={76} width={10} height={8} rx={2} fill="#F7D3A4" />
      </G>
    );
  }
  if (mood === 2) {
    return <Path d="M208 58Q213 64 211 71M214 50Q221 59 218 70" stroke="#E7A396" strokeWidth={3} strokeLinecap="round" fill="none" />;
  }
  if (mood === 3) {
    return (
      <Path
        d="M12 64Q8 72 11 80M208 56Q213 62 211 69M214 48Q221 57 218 68"
        stroke="#E7A396"
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
    );
  }
  if (mood === 4) {
    return (
      <G fill={colors.sun}>
        <Path d={star(30, 46, 10)} />
        <Path d={star(196, 30, 12)} />
        <Path d={star(208, 124, 7)} />
        <Path d={star(14, 150, 6)} />
        <Path d={star(80, 26, 6)} />
      </G>
    );
  }
  // 해장 모드: 머리에 시원한 수건 + 꿀물 한 잔
  return (
    <G>
      <G transform="rotate(-9 140 46)">
        <Rect x={104} y={36} width={72} height={20} rx={10} fill="#BFE3F2" />
        <Path d="M122 38V54M140 37V55M158 38V54" stroke="#9BCFE5" strokeWidth={2.2} />
      </G>
      <Path d="M206 120Q203 113 206 106M214 120Q211 113 214 106" stroke="#C9B9B4" strokeWidth={2} strokeLinecap="round" fill="none" />
      <Path d="M220 131Q228 131 228 137Q228 143 220 143" stroke="#D9C9C2" strokeWidth={4} fill="none" />
      <Rect x={196} y={124} width={25} height={24} rx={6} fill="#FFFDF8" stroke="#D9C9C2" strokeWidth={2.5} />
      <Rect x={199} y={129} width={19} height={6} rx={3} fill={colors.sun} />
    </G>
  );
}

/** 간 (정지 그림). 플랫 벡터, 웹·네이티브 동일 */
export function LiverArt({ mood, size = 200 }: { mood: LiverMood; size?: number }) {
  const [light, dark, limb] = TONE[String(mood)];
  // 화면이 여러 개 겹쳐 있어도 그라데이션 id가 안 겹치게
  const id = `lv${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <Svg width={size} height={(size * 200) / 230} viewBox="0 -8 230 200">
      <Defs>
        <LinearGradient id={id} x1="0.2" y1="0" x2="0.8" y2="1">
          <Stop offset="0" stopColor={light} />
          <Stop offset="1" stopColor={dark} />
        </LinearGradient>
      </Defs>
      {mood === 4 ? <Ellipse cx={114} cy={100} rx={100} ry={80} fill={colors.sun} opacity={0.16} /> : null}
      <Ellipse cx={116} cy={178} rx={50} ry={6} fill="#000" opacity={0.06} />
      <Limbs mood={mood} color={limb} />
      <Path d={BODY} fill={`url(#${id})`} />
      <Path d={SHADE} fill="#7A2318" opacity={0.08} />
      <Ellipse cx={70} cy={70} rx={18} ry={8} fill="#fff" opacity={0.45} transform="rotate(-28 70 70)" />
      <Path d="M122 50Q119 57 122 64" stroke={limb} strokeWidth={2.6} strokeLinecap="round" fill="none" opacity={0.5} />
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
    <View style={{ width: size, height: (size * 200) / 230 }}>
      <Animated.View style={{ transform: [{ translateY }, { rotate }] }}>
        <LiverArt mood={mood} size={size} />
      </Animated.View>
    </View>
  );
}
