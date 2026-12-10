import { Redirect } from 'expo-router';
import { ReactNode } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Polygon, Rect } from 'react-native-svg';
import { giftsOf } from '../core/tank';
import { BUDDY } from '../ui/buddy';
import { Phase, Pond } from '../ui/Pond';
import { T } from '../ui/T';
import { SLOT, Sparkles, TankItemArt, TankLayer } from '../ui/Tank';

/** 개발용 시안: '아주 희귀'를 더 특별하게 세 가지 (배포 빌드에서는 홈으로) */
const b = BUDDY.pink;
const W = 330;
const H = Math.round(W * 0.84);
const k = W / 358;
// 50일까지 아주 희귀가 안 나온 습관 하나 (마지막 자리에 아주 희귀를 놓아 본다)
const SEED = Array.from({ length: 200 }, (_, i) => `e${i}`).find((s) => {
  const g = giftsOf(s);
  return g.slice(0, 6).every((t) => t.rarity !== 'epic') && g[6].kind === 'floor';
})!;
const spot = { x: 0.4, y: 0.99 };
void SLOT;

/* ---------- B: 새 아주 희귀 그림 ---------- */
function Statue() {
  const gold = '#FFCF5C';
  const deep = '#E9A73A';
  return (
    <G>
      <Rect x={-13} y={-9} width={26} height={9} rx={2} fill="#CFC8DD" />
      <Rect x={-15} y={-12} width={30} height={4} rx={1.6} fill="#E4DEEE" />
      <Path d="M-7 -12C-8 -18 -6 -22 0 -22C6 -22 8 -18 7 -12Z" fill={gold} />
      <G stroke={deep} strokeWidth={2.8} strokeLinecap="round">
        <Path d="M-9 -31L-16 -36M-10.5 -27.5L-19 -28M-9.5 -24L-16 -20" />
        <Path d="M9 -31L16 -36M10.5 -27.5L19 -28M9.5 -24L16 -20" />
      </G>
      <Ellipse cx={0} cy={-27.5} rx={11} ry={8.5} fill={gold} />
      <Circle cx={-4.2} cy={-28} r={1.3} fill="#8A5A12" />
      <Circle cx={4.2} cy={-28} r={1.3} fill="#8A5A12" />
      <Path d="M-2 -24.6Q0 -23 2 -24.6" stroke="#8A5A12" strokeWidth={1} fill="none" strokeLinecap="round" />
      <Ellipse cx={-5} cy={-32} rx={3} ry={1.4} fill="#FFFFFF" opacity={0.65} />
    </G>
  );
}

function Ship() {
  return (
    <G>
      <Path d="M-2 -20L1 -54" stroke="#8E5E3A" strokeWidth={3} strokeLinecap="round" />
      <Path d="M1 -52L24 -47L19 -40L23 -33L3 -29Z" fill="#FFF4E6" />
      <Path d="M12 -45L16 -44L15 -40L11 -41Z" fill="#F2D9BE" />
      <Path d="M1 -54L-9 -51L1 -48Z" fill="#FF8FA3" />
      <Path d="M-33 -16L30 -24L23 -3L-27 1Z" fill="#B98258" />
      <Path d="M-33 -16L30 -24" stroke="#8E5E3A" strokeWidth={3} strokeLinecap="round" />
      <Path d="M-30 -8L26 -15" stroke="#A8744C" strokeWidth={1.2} />
      {[
        [-14, -8.5],
        [0, -10.5],
        [14, -12.5],
      ].map(([x, y], i) => (
        <Circle key={i} cx={x} cy={y} r={2.6} fill="#6E5A7E" stroke="#E6C08C" strokeWidth={1} />
      ))}
      <Path d="M-24 0C-26 -6 -21 -9 -23 -15M20 -2C22 -7 18 -10 20 -16" stroke="#7DBE8A" strokeWidth={2.6} strokeLinecap="round" fill="none" />
    </G>
  );
}

function RainbowJelly() {
  const cols = ['#FF8FA3', '#FFB283', '#FFD84D', '#8FD6B0', '#8CC6F2', '#B9A6DF'];
  return (
    <G>
      <Circle cx={0} cy={-2} r={15} fill="#FFFFFF" opacity={0.5} />
      {cols.map((c, i) => {
        const x = -7.5 + i * 3;
        return <Path key={c} d={`M${x} 1C${x - 2} 6 ${x + 2} 10 ${x} 14C${x - 2} 17 ${x + 1} 19 ${x} 21`} stroke={c} strokeWidth={2} strokeLinecap="round" fill="none" />;
      })}
      <Path d="M-12 0C-12 -9 -6 -13 0 -13C6 -13 12 -9 12 0C8 1.8 -8 1.8 -12 0Z" fill="#FBEFFF" />
      <Path d="M-9.5 -1.5C-9.5 -8 -4.5 -10.8 0 -10.8C4.5 -10.8 9.5 -8 9.5 -1.5" stroke="#FFB283" strokeWidth={1.6} fill="none" />
      <Path d="M-7 -1C-7 -6 -3.5 -8.2 0 -8.2C3.5 -8.2 7 -6 7 -1" stroke="#8FD6B0" strokeWidth={1.6} fill="none" />
      <Circle cx={-3.4} cy={-3.4} r={1.1} fill="#3D3A4F" />
      <Circle cx={3.4} cy={-3.4} r={1.1} fill="#3D3A4F" />
    </G>
  );
}

/** 황금 우파상: 우리 우파 그림을 금빛 한 색으로 + 받침대 */
function GoldBuddy({ size }: { size: number }) {
  return (
    <View style={{ width: size, height: size * 1.12, alignItems: 'center' }}>
      <Image source={b.hello} style={{ width: size * 0.92, height: size * 0.92, tintColor: '#F7C04A' }} resizeMode="contain" />
      <Image source={b.hello} style={{ position: 'absolute', top: 0, width: size * 0.92, height: size * 0.92, tintColor: '#FFE7A3', opacity: 0.45, transform: [{ translateX: -size * 0.03 }, { translateY: -size * 0.03 }, { scale: 0.9 }] }} resizeMode="contain" />
      <View style={{ width: size * 0.62, height: size * 0.06, borderRadius: 3, backgroundColor: '#E4DEEE', marginTop: -size * 0.04 }} />
      <View style={{ width: size * 0.54, height: size * 0.14, borderBottomLeftRadius: 4, borderBottomRightRadius: 4, backgroundColor: '#CFC8DD' }} />
    </View>
  );
}
void Statue;

const NEW: { id: string; name: string; box: [number, number, number, number]; art: ReactNode }[] = [
  { id: 'statue', name: '황금 우파상', box: [-21, -38, 42, 39], art: null },
  { id: 'ship', name: '난파선', box: [-35, -56, 70, 58], art: <Ship /> },
  { id: 'rjelly', name: '무지개 해파리', box: [-15, -15, 30, 37], art: <RainbowJelly /> },
];

function Art({ box, s, children }: { box: [number, number, number, number]; s: number; children: ReactNode }) {
  const [x, y, w, h] = box;
  return (
    <Svg width={w * s} height={h * s} viewBox={`${x} ${y} ${w} ${h}`}>
      {children}
    </Svg>
  );
}

/** 바닥 자리에 놓고 반짝이 */
function OnFloor({ box, s, children, sparkle = true }: { box: [number, number, number, number]; s: number; children: ReactNode; sparkle?: boolean }) {
  const w = box[2] * s;
  const h = box[3] * s;
  return (
    <View style={{ position: 'absolute', left: spot.x * W - w / 2, top: spot.y * H - h, width: w, height: h }}>
      {sparkle ? <Sparkles w={w} h={h} k={k} /> : null}
      <Art box={box} s={s}>
        {children}
      </Art>
    </View>
  );
}

/* ---------- C: 수조 전체가 바뀜 ---------- */
function Rays({ w, h }: { w: number; h: number }) {
  const cols = ['#FF8FA3', '#FFD84D', '#8FD6B0', '#8CC6F2', '#B9A6DF'];
  return (
    <Svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0 }}>
      {cols.map((c, i) => {
        const x0 = w * (0.12 + i * 0.19);
        const bw = w * 0.09;
        return <Polygon key={c} points={`${x0},0 ${x0 + bw},0 ${x0 + bw - w * 0.28},${h} ${x0 - w * 0.28},${h}`} fill={c} opacity={0.24} />;
      })}
    </Svg>
  );
}

function StarWater({ w, h, color = '#FFFFFF' }: { w: number; h: number; color?: string }) {
  const boxes: [number, number][] = [
    [0.08, 0.55],
    [0.3, 0.3],
    [0.45, 0.62],
    [0.62, 0.1],
    [0.82, 0.38],
  ];
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: w, height: h }}>
      {boxes.map(([x, y], i) => (
        <View key={i} style={{ position: 'absolute', left: x * w, top: y * h, width: w * 0.14, height: w * 0.14 }}>
          <Sparkles w={w * 0.14} h={w * 0.14} k={w / 358} halo={false} color={color} />
        </View>
      ))}
    </View>
  );
}

function GoldTint({ w, h }: { w: number; h: number }) {
  return <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: w, height: h * 0.55, backgroundColor: 'rgba(255,206,84,0.3)' }} />;
}

const THEMES: { name: string; phase: Phase; fx: (w: number, h: number) => ReactNode }[] = [
  { name: '무지개 빛줄기', phase: 'day', fx: (w, h) => <Rays w={w} h={h} /> },
  { name: '별빛 물', phase: 'night', fx: (w, h) => <StarWater w={w} h={h} color="#FFE9A8" /> },
  { name: '황금 물결', phase: 'day', fx: (w, h) => (
      <>
        <GoldTint w={w} h={h} />
        <StarWater w={w} h={h} color="#FFC93D" />
      </>
    ) },
];

/* ---------- 화면 ---------- */
function Base({ phase = 'day', children }: { phase?: Phase; children?: ReactNode }) {
  return (
    <Pond
      buddy={b}
      width={W}
      height={H}
      phase={phase}
      scene={
        <>
          <TankLayer buddy={b} seed={SEED} width={W} height={H} phase={phase} kept={50} />
          {children}
        </>
      }
    />
  );
}

function Card({ name, children, dark }: { name: string; children: ReactNode; dark?: boolean }) {
  return (
    <View style={[st.card, dark && { backgroundColor: '#2A2C4E' }]}>
      <View style={{ height: 62, alignItems: 'center', justifyContent: 'flex-end' }}>{children}</View>
      <T v="captionStrong" color={dark ? '#FFFFFF' : undefined} style={{ marginTop: 6 }}>
        {name}
      </T>
    </View>
  );
}

function Col({ title, sub, tank, cards }: { title: string; sub: string; tank: ReactNode; cards: ReactNode }) {
  return (
    <View style={{ width: W, gap: 10 }}>
      <View>
        <T v="title3">{title}</T>
        <T v="caption" color="#6B6B78">
          {sub}
        </T>
      </View>
      {tank}
      <View style={{ flexDirection: 'row', gap: 8 }}>{cards}</View>
    </View>
  );
}

const OLD: { id: 'clam' | 'duck' | 'crown'; name: string; box: [number, number] }[] = [
  { id: 'clam', name: '진주 조개', box: [46, 39] },
  { id: 'duck', name: '고무 오리', box: [32, 26] },
  { id: 'crown', name: '금왕관', box: [34, 27] },
];

export default function EpicLab() {
  if (!__DEV__) return <Redirect href="/" />;
  const s = k * 1.55;
  return (
    <ScrollView horizontal contentContainerStyle={{ padding: 18, gap: 22, backgroundColor: '#FFFFFF', alignItems: 'flex-start' }}>
      <Col
        title="A 반짝반짝"
        sub="지금 3개 그대로 + 금빛 후광·반짝이가 계속"
        tank={
          <Base>
            <View style={{ position: 'absolute', left: spot.x * W - (46 * s) / 2, top: spot.y * H - 39 * s, width: 46 * s, height: 39 * s }}>
              <Sparkles w={46 * s} h={39 * s} k={k} />
              <TankItemArt id="clam" buddy={b} k={s} />
            </View>
          </Base>
        }
        cards={OLD.map((o) => (
          <Card key={o.id} name={o.name}>
            <View style={{ width: o.box[0] * 1.4, height: o.box[1] * 1.4 }}>
              <Sparkles w={o.box[0] * 1.4} h={o.box[1] * 1.4} k={0.8} />
              <TankItemArt id={o.id} buddy={b} k={1.4} />
            </View>
          </Card>
        ))}
      />
      <Col
        title="B 더 대단한 것"
        sub="황금 우파상·난파선·무지개 해파리 + 반짝이"
        tank={
          <Base>
            <View style={{ position: 'absolute', left: spot.x * W - 34, top: spot.y * H - 76, width: 68, height: 76 }}>
              <Sparkles w={68} h={76} k={k} />
              <GoldBuddy size={68} />
            </View>
          </Base>
        }
        cards={NEW.map((o) => {
          const sc = o.id === 'ship' ? 0.95 : 1.45;
          return (
            <Card key={o.id} name={o.name}>
              {o.id === 'statue' ? (
                <View style={{ width: 52, height: 58 }}>
                  <Sparkles w={52} h={58} k={0.8} />
                  <GoldBuddy size={52} />
                </View>
              ) : (
                <View style={{ width: o.box[2] * sc, height: o.box[3] * sc }}>
                  <Sparkles w={o.box[2] * sc} h={o.box[3] * sc} k={0.8} />
                  <Art box={o.box} s={sc}>
                    {o.art}
                  </Art>
                </View>
              )}
            </Card>
          );
        })}
      />
      <Col
        title="C 수조가 바뀜"
        sub="아주 희귀는 물건 대신 수조 전체에 효과"
        tank={<Base>{THEMES[0].fx(W, H)}</Base>}
        cards={THEMES.map((t) => (
          <View key={t.name} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
            <Pond buddy={b} width={100} height={84} radius={14} phase={t.phase} scene={t.fx(100, 84)} />
            <T v="captionStrong">{t.name}</T>
          </View>
        ))}
      />
    </ScrollView>
  );
}

const st = StyleSheet.create({
  card: { flex: 1, backgroundColor: '#FFF0C9', borderRadius: 16, paddingVertical: 10, alignItems: 'center' },
});
