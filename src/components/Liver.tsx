import { useEffect, useId, useRef } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import type { LiverLevel } from '../lib/stats';

export type LiverMood = LiverLevel | 'hangover';

type Palette = { body: string; light: string; shade: string; cheek: string };

const PALETTES: Record<string, Palette> = {
  '0': { body: '#C7A39B', light: '#D8BDB6', shade: '#AE8A82', cheek: '#D9ABA2' },
  '1': { body: '#D9917F', light: '#E9AE9F', shade: '#BF7866', cheek: '#F2A595' },
  '2': { body: '#E67F6C', light: '#F3A08F', shade: '#CC6654', cheek: '#FF9C8C' },
  '3': { body: '#EE6C5C', light: '#F9917F', shade: '#D45444', cheek: '#FF8B7E' },
  '4': { body: '#F4625A', light: '#FF8C7F', shade: '#D94B43', cheek: '#FF8579' },
  hangover: { body: '#D79C91', light: '#E6B6AC', shade: '#BE8378', cheek: '#EFAFA4' },
};

const INK = '#4A2C2A';

// 동글동글한 간 모양: 왼쪽 작은 엽 + 오른쪽 큰 엽
const BODY =
  'M30 112 C20 86 48 64 88 66 C100 66 108 58 120 54 C156 42 186 66 182 104 C179 140 150 160 112 158 C74 156 38 140 30 112 Z';

function star(cx: number, cy: number, r: number) {
  return `M${cx} ${cy - r} Q${cx} ${cy} ${cx + r} ${cy} Q${cx} ${cy} ${cx} ${cy + r} Q${cx} ${cy} ${cx - r} ${cy} Q${cx} ${cy} ${cx} ${cy - r} Z`;
}

function Eyes({ mood }: { mood: LiverMood }) {
  const L = 92;
  const R = 130;
  const Y = 104;
  switch (mood) {
    case 0: // 지침: 반쯤 감긴 눈 + 다크서클
      return (
        <G>
          <Path d={`M${L - 8} ${Y - 1} Q${L} ${Y - 4} ${L + 8} ${Y - 1}`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
          <Path d={`M${R - 8} ${Y - 1} Q${R} ${Y - 4} ${R + 8} ${Y - 1}`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
          <Ellipse cx={L} cy={Y + 2} rx={3.5} ry={2.5} fill={INK} />
          <Ellipse cx={R} cy={Y + 2} rx={3.5} ry={2.5} fill={INK} />
          <Path d={`M${L - 9} ${Y + 9} Q${L} ${Y + 14} ${L + 9} ${Y + 9}`} stroke="#9C7480" strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.6} />
          <Path d={`M${R - 9} ${Y + 9} Q${R} ${Y + 14} ${R + 9} ${Y + 9}`} stroke="#9C7480" strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.6} />
        </G>
      );
    case 1: // 회복 중: 졸리지만 괜찮은 눈
      return (
        <G>
          <Ellipse cx={L} cy={Y + 1} rx={4} ry={4.5} fill={INK} />
          <Ellipse cx={R} cy={Y + 1} rx={4} ry={4.5} fill={INK} />
          <Circle cx={L + 1.3} cy={Y - 0.5} r={1.4} fill="#fff" />
          <Circle cx={R + 1.3} cy={Y - 0.5} r={1.4} fill="#fff" />
          <Path d={`M${L - 7} ${Y - 5} Q${L} ${Y - 8} ${L + 7} ${Y - 5}`} stroke={INK} strokeWidth={2.5} fill="none" strokeLinecap="round" />
          <Path d={`M${R - 7} ${Y - 5} Q${R} ${Y - 8} ${R + 7} ${Y - 5}`} stroke={INK} strokeWidth={2.5} fill="none" strokeLinecap="round" />
        </G>
      );
    case 2: // 보통: 동그란 눈
      return (
        <G>
          <Circle cx={L} cy={Y} r={6} fill={INK} />
          <Circle cx={R} cy={Y} r={6} fill={INK} />
          <Circle cx={L + 2} cy={Y - 2} r={2} fill="#fff" />
          <Circle cx={R + 2} cy={Y - 2} r={2} fill="#fff" />
        </G>
      );
    case 3: // 쌩쌩: 큰 눈 + 하이라이트 두 개
      return (
        <G>
          <Circle cx={L} cy={Y} r={7.5} fill={INK} />
          <Circle cx={R} cy={Y} r={7.5} fill={INK} />
          <Circle cx={L + 2.5} cy={Y - 2.5} r={2.6} fill="#fff" />
          <Circle cx={R + 2.5} cy={Y - 2.5} r={2.6} fill="#fff" />
          <Circle cx={L - 2.5} cy={Y + 3} r={1.2} fill="#fff" />
          <Circle cx={R - 2.5} cy={Y + 3} r={1.2} fill="#fff" />
        </G>
      );
    case 4: // 반짝반짝: 웃는 눈 ^ ^
      return (
        <G>
          <Path d={`M${L - 8} ${Y + 3} Q${L} ${Y - 9} ${L + 8} ${Y + 3}`} stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
          <Path d={`M${R - 8} ${Y + 3} Q${R} ${Y - 9} ${R + 8} ${Y + 3}`} stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
        </G>
      );
    case 'hangover': // 해장 모드: 편안하게 감은 눈
      return (
        <G>
          <Path d={`M${L - 7} ${Y} Q${L} ${Y + 6} ${L + 7} ${Y}`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
          <Path d={`M${R - 7} ${Y} Q${R} ${Y + 6} ${R + 7} ${Y}`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
        </G>
      );
  }
}

function Mouth({ mood }: { mood: LiverMood }) {
  switch (mood) {
    case 0:
      return <Path d="M101 126 Q106 122 111 126 Q116 130 121 126" stroke={INK} strokeWidth={2.8} fill="none" strokeLinecap="round" />;
    case 1:
      return <Path d="M104 123 Q111 128 118 123" stroke={INK} strokeWidth={2.8} fill="none" strokeLinecap="round" />;
    case 2:
      return <Path d="M102 121 Q111 131 120 121" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />;
    case 3:
    case 4:
      return (
        <G>
          <Path d="M100 119 Q111 138 122 119 Z" fill="#7A2E2A" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
          <Ellipse cx={111} cy={129} rx={5} ry={3} fill="#FF8C8C" />
        </G>
      );
    case 'hangover':
      return <Path d="M106 123 Q111 127 116 123" stroke={INK} strokeWidth={2.6} fill="none" strokeLinecap="round" />;
  }
}

function Arms({ mood, p }: { mood: LiverMood; p: Palette }) {
  const up = mood === 3 || mood === 4;
  return (
    <G>
      {/* 왼팔 */}
      <Ellipse cx={32} cy={124} rx={8} ry={12} fill={p.shade} transform="rotate(35 32 124)" />
      {/* 오른팔 */}
      {up ? (
        <Ellipse cx={186} cy={86} rx={8} ry={13} fill={p.shade} transform="rotate(25 186 86)" />
      ) : mood === 'hangover' ? null : (
        <Ellipse cx={180} cy={124} rx={8} ry={12} fill={p.shade} transform="rotate(-35 180 124)" />
      )}
    </G>
  );
}

function Extras({ mood }: { mood: LiverMood }) {
  if (mood === 0) {
    // 식은땀 한 방울
    return <Path d="M164 62 Q170 72 164 76 Q158 72 164 62 Z" fill="#A9D8F0" stroke="#7FBFE0" strokeWidth={1.5} />;
  }
  if (mood === 1) {
    // 반창고
    return (
      <G transform="rotate(-28 62 84)">
        <Rect x={48} y={79} width={28} height={10} rx={5} fill="#FBE3C4" stroke="#E2BE94" strokeWidth={1.5} />
        <Rect x={57} y={79} width={10} height={10} fill="#F5D3A8" />
        <Circle cx={60} cy={82.5} r={0.9} fill="#D9AF80" />
        <Circle cx={64} cy={85.5} r={0.9} fill="#D9AF80" />
      </G>
    );
  }
  if (mood === 3) {
    // 신난 효과선
    return (
      <G stroke="#F5A623" strokeWidth={3} strokeLinecap="round">
        <Path d="M20 70 L10 62" />
        <Path d="M18 88 L6 86" />
        <Path d="M196 60 L190 50" />
      </G>
    );
  }
  if (mood === 4) {
    return (
      <G fill="#FFD45C" stroke="#F5B82E" strokeWidth={1}>
        <Path d={star(22, 64, 10)} />
        <Path d={star(178, 40, 12)} />
        <Path d={star(190, 140, 7)} />
        <Path d={star(14, 146, 6)} />
        <Path d={star(60, 36, 6)} />
      </G>
    );
  }
  if (mood === 'hangover') {
    return (
      <G>
        {/* 머리 위 시원한 수건 */}
        <G transform="rotate(-10 136 52)">
          <Rect x={102} y={42} width={68} height={20} rx={10} fill="#BDE4F4" stroke="#8CC9E4" strokeWidth={2} />
          <Path d="M118 44 L118 60 M136 43 L136 61 M154 44 L154 60" stroke="#8CC9E4" strokeWidth={2} />
        </G>
        {/* 꿀물 한 잔 */}
        <Path d="M152 112 Q148 106 152 100 M160 112 Q156 106 160 100" stroke="#C9B8B0" strokeWidth={2} fill="none" strokeLinecap="round" />
        <Path d="M168 124 Q178 124 178 132 Q178 140 168 140" stroke="#E7C9B9" strokeWidth={3} fill="none" />
        <Rect x={144} y={118} width={26} height={26} rx={6} fill="#FFFFFF" stroke="#E7C9B9" strokeWidth={2} />
        <Rect x={147} y={122} width={20} height={6} rx={3} fill="#F6C453" />
        <Ellipse cx={176} cy={132} rx={7} ry={9} fill="#BE8378" />
      </G>
    );
  }
  return null;
}

type Props = { mood: LiverMood; size?: number; animate?: boolean };

export function LiverArt({ mood, size = 200 }: { mood: LiverMood; size?: number }) {
  const p = PALETTES[String(mood)];
  const gid = `g${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <LinearGradient id={gid} x1="0.2" y1="0.1" x2="0.8" y2="1">
          <Stop offset="0" stopColor={p.light} />
          <Stop offset="0.55" stopColor={p.body} />
          <Stop offset="1" stopColor={p.shade} />
        </LinearGradient>
      </Defs>

      {mood === 4 && <Circle cx={106} cy={106} r={92} fill="#FFE9A8" opacity={0.45} />}

      {/* 바닥 그림자 */}
      <Ellipse cx={108} cy={176} rx={56} ry={7} fill="#000" opacity={0.07} />

      {/* 발 */}
      <Ellipse cx={92} cy={162} rx={13} ry={8} fill={p.shade} />
      <Ellipse cx={134} cy={160} rx={13} ry={8} fill={p.shade} />

      <Arms mood={mood} p={p} />

      {/* 몸 */}
      <Path d={BODY} fill={`url(#${gid})`} stroke={p.shade} strokeWidth={2.5} strokeLinejoin="round" />
      {/* 광택 */}
      <Ellipse cx={66} cy={86} rx={13} ry={6} fill="#fff" opacity={mood === 0 ? 0.2 : 0.45} transform="rotate(-25 66 86)" />
      {typeof mood === 'number' && mood >= 2 && <Circle cx={160} cy={74} r={4} fill="#fff" opacity={0.5} />}

      {/* 볼터치 */}
      <Ellipse cx={78} cy={118} rx={9} ry={5.5} fill={p.cheek} opacity={mood === 0 ? 0.35 : 0.85} />
      <Ellipse cx={144} cy={118} rx={9} ry={5.5} fill={p.cheek} opacity={mood === 0 ? 0.35 : 0.85} />

      <Eyes mood={mood} />
      <Mouth mood={mood} />
      <Extras mood={mood} />
    </Svg>
  );
}

/** 둥실둥실 떠 있는 간 캐릭터 */
export function Liver({ mood, size = 200, animate = true }: Props) {
  const t = useRef(new Animated.Value(0)).current;
  const lively = mood === 3 || mood === 4;
  const tired = mood === 0 || mood === 'hangover';

  useEffect(() => {
    if (!animate) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(t, {
          toValue: 1,
          duration: tired ? 2200 : lively ? 900 : 1500,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(t, {
          toValue: 0,
          duration: tired ? 2200 : lively ? 900 : 1500,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [animate, lively, tired, t]);

  const amp = tired ? 2 : lively ? 7 : 4;
  const translateY = t.interpolate({ inputRange: [0, 1], outputRange: [0, -amp] });
  const scaleY = t.interpolate({ inputRange: [0, 1], outputRange: [1, tired ? 0.99 : 1.02] });

  return (
    <View style={{ width: size, height: size }}>
      <Animated.View style={{ transform: [{ translateY }, { scaleY }] }}>
        <LiverArt mood={mood} size={size} />
      </Animated.View>
    </View>
  );
}
