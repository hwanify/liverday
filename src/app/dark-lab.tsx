import { Redirect } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { BUDDY, BUDDY_LIST } from '../ui/buddy';
import { Face } from '../ui/Face';
import { GrowBuddy } from '../ui/GrowBuddy';
import { Icon } from '../ui/Icon';
import { mix, Phase, Pond } from '../ui/Pond';
import { T } from '../ui/T';
import { TankGlyph, TankLayer } from '../ui/Tank';
import { tankItemOf } from '../core/tank';

/** 개발용 시안: 앱 전체 다크 모드 세 가지 + 지금 (배포 빌드에서는 홈으로) */
const b = BUDDY.pink;
const N = 22;
const W = 390;
const CW = W - 32;
const CH = Math.round(CW * 0.84);

type Theme = {
  name: string;
  sub: string;
  bg: string;
  card: string;
  fill: string;
  line: string;
  ink: string;
  ink2: string;
  ink3: string;
  phase: Phase;
  water?: { top: string; bottom: string; weed: string; sand: string };
  label: string;
  track: string;
  trackFill: string;
  primary: [string, string];
  secondary: [string, string];
  done: string;
  doneGlyph: string;
  empty: string;
  emptyGlyph: string;
  accent: string;
  soft: string;
  chipOn: string;
  tab: string;
};

const plum = (t: number) => mix(b.deep, '#0F0A10', t);
const THEMES: Theme[] = [
  {
    name: '지금 (밝은 화면)',
    sub: '비교용',
    bg: '#FFFFFF',
    card: '#FFFFFF',
    fill: '#F2F2F5',
    line: '#E8E8EE',
    ink: '#18181B',
    ink2: '#52525B',
    ink3: '#6B6B74',
    phase: 'day',
    label: b.ink,
    track: 'rgba(255,255,255,0.8)',
    trackFill: b.deep,
    primary: ['#18181B', '#FFFFFF'],
    secondary: ['#F2F2F5', '#18181B'],
    done: b.deep,
    doneGlyph: '#FFFFFF',
    empty: '#F2F2F5',
    emptyGlyph: '#C4C4CE',
    accent: b.ink,
    soft: b.tint,
    chipOn: b.tint,
    tab: '#FFFFFF',
  },
  {
    name: 'A 밤바다',
    sub: '지금의 밤 수조 남색을 앱 전체로',
    bg: '#121429',
    card: '#1A1D38',
    fill: '#1F2343',
    line: '#2B2F55',
    ink: '#FFFFFF',
    ink2: 'rgba(255,255,255,0.72)',
    ink3: 'rgba(255,255,255,0.5)',
    phase: 'night',
    water: { top: '#1C1F3D', bottom: '#2E3266', weed: '#4A4F96', sand: '#262A58' },
    label: 'rgba(255,255,255,0.74)',
    track: 'rgba(255,255,255,0.16)',
    trackFill: b.body,
    primary: ['#FFFFFF', '#121429'],
    secondary: ['#252949', '#FFFFFF'],
    done: b.body,
    doneGlyph: '#121429',
    empty: '#1F2343',
    emptyGlyph: '#3A3F6B',
    accent: b.body,
    soft: 'rgba(251,170,187,0.16)',
    chipOn: 'rgba(251,170,187,0.16)',
    tab: '#15172F',
  },
  {
    name: 'B 완전 블랙',
    sub: '검정 바탕, 친구 색만 또렷하게',
    bg: '#000000',
    card: '#111114',
    fill: '#1B1B20',
    line: '#29292F',
    ink: '#F5F5F7',
    ink2: '#A9A9B3',
    ink3: '#7F7F89',
    phase: 'night',
    water: { top: '#131316', bottom: mix('#131316', b.deep, 0.2), weed: mix('#2A2A32', b.deep, 0.4), sand: mix('#1B1B20', b.deep, 0.14) },
    label: b.body,
    track: 'rgba(255,255,255,0.14)',
    trackFill: b.deep,
    primary: [b.body, '#2A0E16'],
    secondary: ['#1B1B20', '#F5F5F7'],
    done: b.deep,
    doneGlyph: '#FFFFFF',
    empty: '#1B1B20',
    emptyGlyph: '#3A3A42',
    accent: b.body,
    soft: 'rgba(235,114,126,0.18)',
    chipOn: 'rgba(235,114,126,0.18)',
    tab: '#0A0A0C',
  },
  {
    name: 'C 친구 색 밤',
    sub: '친구 색이 스민 짙은 밤 (습관마다 다름)',
    bg: plum(0.9),
    card: plum(0.85),
    fill: plum(0.81),
    line: plum(0.74),
    ink: '#FFF4F6',
    ink2: 'rgba(255,244,246,0.72)',
    ink3: 'rgba(255,244,246,0.5)',
    phase: 'night',
    water: { top: mix(b.deep, '#120B12', 0.8), bottom: mix(b.deep, '#120B12', 0.6), weed: mix(b.deep, '#120B12', 0.35), sand: mix(b.deep, '#120B12', 0.7) },
    label: 'rgba(255,244,246,0.74)',
    track: 'rgba(255,255,255,0.16)',
    trackFill: b.body,
    primary: [b.body, '#3A1320'],
    secondary: [plum(0.78), '#FFF4F6'],
    done: b.deep,
    doneGlyph: '#FFFFFF',
    empty: plum(0.8),
    emptyGlyph: plum(0.62),
    accent: b.body,
    soft: 'rgba(251,170,187,0.16)',
    chipOn: 'rgba(251,170,187,0.18)',
    tab: plum(0.87),
  },
];

const NAMES = ['술', '담배', '당', '숏폼'];

function Screen({ t }: { t: Theme }) {
  const size = Math.floor((CW - 4 - 9 * 6) / 10);
  return (
    <View style={{ width: W, backgroundColor: t.bg, borderRadius: 28, overflow: 'hidden' }}>
      <View style={{ paddingTop: 16 }}>
        {/* 습관 칩 */}
        <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16 }}>
          {BUDDY_LIST.map((x, i) => (
            <View key={x.id} style={[s.chip, { backgroundColor: i === 0 ? t.chipOn : t.fill, borderColor: i === 0 ? (t.phase === 'day' ? b.deep : b.body) : 'transparent' }]}>
              <Face buddy={x} size={24} />
              <T v="calloutStrong" color={i === 0 ? t.ink : t.ink2}>
                {NAMES[i]}
              </T>
            </View>
          ))}
        </View>

        {/* 물속 카드 */}
        <View style={{ paddingHorizontal: 16, marginTop: 12 }}>
          <Pond
            buddy={b}
            width={CW}
            height={CH}
            phase={t.phase}
            water={t.water}
            scene={<TankLayer buddy={b} width={CW} height={CH} phase={t.phase} kept={N} shade={t.water?.bottom} />}
            art={(F) => <GrowBuddy buddy="pink" day={N} size={F} />}
          >
            <View style={{ position: 'absolute', left: 22, top: 22, width: '46%' }}>
              <T v="calloutStrong" color={t.label}>
                술 참은 날
              </T>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', marginTop: 2 }}>
                <T v="hero" color={t.ink}>
                  {N}
                </T>
                <T v="title1" color={t.ink} style={{ marginLeft: 2, marginBottom: 8 }}>
                  일
                </T>
              </View>
              <View style={[s.track, { backgroundColor: t.track }]}>
                <View style={[s.trackFill, { width: `${N}%`, backgroundColor: t.trackFill }]} />
              </View>
              <T v="captionStrong" color={t.ink2} style={{ marginTop: 8 }}>
                100일까지 78일
              </T>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 }}>
                <TankGlyph id="fish" size={16} color={t.phase === 'day' ? b.ink : t.accent} />
                <T v="captionStrong" color={t.phase === 'day' ? b.ink : t.accent}>
                  8일 뒤 수조에 물고기
                </T>
              </View>
            </View>
          </Pond>
        </View>

        {/* 버튼 */}
        <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16, marginTop: 14 }}>
          <View style={[s.btn, { flex: 1, backgroundColor: t.secondary[0] }]}>
            <T v="bodyStrong" color={t.secondary[1]}>
              했어
            </T>
          </View>
          <View style={[s.btn, { flex: 2.2, backgroundColor: t.primary[0] }]}>
            <T v="bodyStrong" color={t.primary[1]}>
              오늘도 참았어
            </T>
          </View>
        </View>

        {/* 성장 줄 */}
        <View style={[s.grow, { borderColor: t.line, backgroundColor: t.card }]}>
          <View style={[s.growIcon, { backgroundColor: t.soft }]}>
            <Icon name="sparkle" size={18} color={t.accent} stroke={2} />
          </View>
          <View style={{ flex: 1 }}>
            <T v="calloutStrong" color={t.ink}>
              오늘 참으면 또 자라요
            </T>
            <T v="caption" color={t.ink2} style={{ marginTop: 1 }}>
              30일째엔 풍성한 아가미
            </T>
          </View>
          <T v="captionStrong" color={t.accent}>
            성장 앨범
          </T>
          <Icon name="chevronRight" size={16} color={t.accent} stroke={2.2} />
        </View>

        {/* 숫자 */}
        <View style={[s.stats, { backgroundColor: t.fill }]}>
          {[
            ['연속', '3일'],
            ['아낀 돈', '14.7만원'],
            ['최고 기록', '12일'],
          ].map(([a, v], i) => (
            <View key={a} style={{ flex: 1, alignItems: 'center', borderLeftWidth: i ? StyleSheet.hairlineWidth : 0, borderColor: t.line }}>
              <T v="caption" color={t.ink3}>
                {a}
              </T>
              <T v="title3" color={t.ink} style={{ marginTop: 2 }}>
                {v}
              </T>
            </View>
          ))}
        </View>

        {/* 100칸 */}
        <View style={{ paddingHorizontal: 18, paddingTop: 26 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
            <T v="title3" color={t.ink}>
              100일 채우기
            </T>
            <T v="callout" color={t.ink3}>
              {N} / 100
            </T>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {Array.from({ length: 50 }, (_, j) => {
              const i = j + 1;
              const done = i <= N;
              const today = i === N + 1;
              const item = tankItemOf(i);
              return (
                <View
                  key={i}
                  style={{
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: done ? t.done : today ? 'transparent' : t.empty,
                    borderWidth: today ? 1.5 : 0,
                    borderStyle: 'dashed',
                    borderColor: t.done,
                  }}
                >
                  {item ? <TankGlyph id={item.id} size={Math.round(size * 0.68)} color={done ? t.doneGlyph : t.emptyGlyph} cut={done ? t.done : t.empty} /> : null}
                </View>
              );
            })}
          </View>
        </View>

        {/* 탭 바 */}
        <View style={[s.tabs, { backgroundColor: t.tab, borderColor: t.line }]}>
          {(
            [
              ['home', '홈'],
              ['calendar', '기록'],
              ['', '우파'],
              ['wind', '참기'],
              ['user', '나'],
            ] as const
          ).map(([ic, label], i) => (
            <View key={label} style={{ flex: 1, alignItems: 'center', gap: 3 }}>
              {ic ? <Icon name={ic} size={24} color={i === 0 ? t.ink : t.ink3} stroke={i === 0 ? 2.2 : 1.8} /> : <View style={{ marginTop: -22 }}><Face buddy={b} size={50} ring={t.tab} /></View>}
              <T v="micro" color={i === 0 ? t.ink : t.ink3}>
                {label}
              </T>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

export default function DarkLab() {
  if (!__DEV__) return <Redirect href="/" />;
  return (
    <ScrollView horizontal contentContainerStyle={{ padding: 16, gap: 18, backgroundColor: '#D9D9E0' }}>
      {THEMES.map((t) => (
        <View key={t.name} style={{ gap: 8 }}>
          <View style={{ paddingHorizontal: 6 }}>
            <T v="title3">{t.name}</T>
            <T v="caption" color="#52525B">
              {t.sub}
            </T>
          </View>
          <Screen t={t} />
        </View>
      ))}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 38, paddingLeft: 6, paddingRight: 12, borderRadius: 19, borderWidth: 1.5 },
  track: { width: '84%', height: 6, borderRadius: 3, marginTop: 10, overflow: 'hidden' },
  trackFill: { height: 6, borderRadius: 3 },
  btn: { height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  grow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 16, marginTop: 12, paddingLeft: 12, paddingRight: 14, paddingVertical: 12, borderRadius: 20, borderWidth: 1 },
  growIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  stats: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginTop: 12, paddingVertical: 16, borderRadius: 20 },
  tabs: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 22, paddingTop: 10, paddingBottom: 18, borderTopWidth: StyleSheet.hairlineWidth },
});
