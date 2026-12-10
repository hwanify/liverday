import { Redirect } from 'expo-router';
import { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Path } from 'react-native-svg';
import { nextTank, TANK } from '../core/tank';
import { BUDDY } from '../ui/buddy';
import { Face } from '../ui/Face';
import { Icon } from '../ui/Icon';
import { T } from '../ui/T';
import { TankGlyph, TankItemArt } from '../ui/Tank';
import { c, r } from '../ui/tokens';

/** 개발용 시안: 홈 '100일 채우기' 점 판 대신 네 가지 (배포 빌드에서는 홈으로) */
const b = BUDDY.pink;
const N = 21;
const W = 390;
const CW = W - 40;
const next = nextTank(N)!;

function Art({ id, k = 1 }: { id: (typeof TANK)[number]['id']; k?: number }) {
  return id === 'fish' ? <TankGlyph id="fish" size={30 * k} color="#FFB283" /> : <TankItemArt id={id} buddy={b} k={k} />;
}

/* A 선물 길: 선물 사이 간격은 같게, 지금 자리에 우파 */
function Road() {
  const n = TANK.length;
  const gap = (CW - 40) / (n - 1);
  const xs = TANK.map((_, i) => 20 + i * gap);
  const idx = TANK.findIndex((t) => t.day > N);
  const prev = TANK[idx - 1];
  const pos = xs[idx - 1] + ((N - prev.day) / (TANK[idx].day - prev.day)) * gap;
  return (
    <View>
      <View style={{ height: 120 }}>
        <View style={[st.track, { left: 20, width: CW - 40 }]} />
        <View style={[st.track, { left: 20, width: pos - 20, backgroundColor: b.deep }]} />
        {TANK.map((t, i) => {
          const got = t.day <= N;
          return (
            <View key={t.id} style={{ position: 'absolute', left: xs[i] - 22, top: 38, width: 44, alignItems: 'center' }}>
              <View style={[st.station, got ? { backgroundColor: b.tint, borderColor: b.deep } : { backgroundColor: c.white, borderColor: c.line }]}>
                <View style={{ opacity: got ? 1 : 0.35 }}>
                  <TankGlyph id={t.id} size={22} color={got ? b.ink : c.ink3} cut={got ? b.tint : c.white} />
                </View>
              </View>
              <T v="captionStrong" color={got ? b.ink : c.ink3} style={{ marginTop: 6 }}>
                {t.day}
              </T>
            </View>
          );
        })}
        <View style={{ position: 'absolute', left: pos - 18, top: 0, alignItems: 'center' }}>
          <Face buddy={b} size={36} ring={c.white} />
        </View>
      </View>
      <View style={[st.note, { backgroundColor: c.fill }]}>
        <TankGlyph id={next.item.id} size={18} color={b.ink} />
        <T v="calloutStrong">{next.left}일 뒤 물고기</T>
        <T v="callout" color={c.ink3} style={{ marginLeft: 'auto' }}>
          {N} / 100일
        </T>
      </View>
    </View>
  );
}

/* B 100칸 링 */
function Ring() {
  const S = 260;
  const R = 104;
  const ticks = Array.from({ length: 100 }, (_, i) => i);
  const at = (i: number, rr: number) => {
    const a = (i / 100) * Math.PI * 2 - Math.PI / 2;
    return [S / 2 + Math.cos(a) * rr, S / 2 + Math.sin(a) * rr];
  };
  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ width: S, height: S }}>
        <Svg width={S} height={S}>
          {ticks.map((i) => {
            const [x1, y1] = at(i + 0.5, R - 9);
            const [x2, y2] = at(i + 0.5, R + 9);
            return <Line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={i < N ? b.deep : i === N ? b.body : '#E6E6EC'} strokeWidth={3.2} strokeLinecap="round" />;
          })}
        </Svg>
        {TANK.map((t) => {
          const [x, y] = at(t.day - 0.5, R + 30);
          const got = t.day <= N;
          return (
            <View key={t.id} style={[st.ringIcon, { left: x - 15, top: y - 15, backgroundColor: got ? b.tint : c.fill }]}>
              <TankGlyph id={t.id} size={18} color={got ? b.ink : '#B9B9C3'} cut={got ? b.tint : c.fill} />
            </View>
          );
        })}
        <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
          <T v="hero">{N}</T>
          <T v="callout" color={c.ink3} style={{ marginTop: -6 }}>
            / 100일
          </T>
        </View>
      </View>
    </View>
  );
}

/* C 선물 목록 */
function List() {
  return (
    <View style={{ gap: 8 }}>
      {TANK.map((t) => {
        const got = t.day <= N;
        const isNext = t.id === next.item.id;
        return (
          <View key={t.id} style={[st.row, isNext && { borderColor: b.deep, backgroundColor: b.tint }, !got && !isNext && { opacity: 0.45 }]}>
            <View style={[st.rowArt, { backgroundColor: got ? b.tint : c.fill }]}>
              <Art id={t.id} k={0.75} />
            </View>
            <View style={{ flex: 1 }}>
              <T v="calloutStrong">{t.name}</T>
              {isNext ? (
                <View style={st.mini}>
                  <View style={{ width: `${((N - 14) / (30 - 14)) * 100}%`, height: 6, borderRadius: 3, backgroundColor: b.deep }} />
                </View>
              ) : (
                <T v="caption" color={c.ink3}>
                  {t.day}일째
                </T>
              )}
            </View>
            {got ? (
              <Icon name="check" size={18} color={b.ink} stroke={2.6} />
            ) : (
              <T v="captionStrong" color={isNext ? b.ink : c.ink3}>
                {t.day - N}일 뒤
              </T>
            )}
          </View>
        );
      })}
    </View>
  );
}

/* D 열 칸 막대 열 줄 */
function Bars() {
  return (
    <View style={{ gap: 8 }}>
      {Array.from({ length: 10 }, (_, row) => {
        const from = row * 10 + 1;
        const fill = Math.max(0, Math.min(10, N - row * 10));
        const gift = TANK.filter((t) => t.day >= from && t.day < from + 10);
        return (
          <View key={row} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <T v="caption" color={fill ? c.ink2 : c.mute} style={{ width: 54, fontVariant: ['tabular-nums'] }}>
              {from}~{from + 9}
            </T>
            <View style={[st.bar, { flex: 1 }]}>
              {Array.from({ length: 10 }, (_, i) => (
                <View
                  key={i}
                  style={{
                    flex: 1,
                    backgroundColor: i < fill ? b.deep : row * 10 + i === N ? b.body : 'transparent',
                    borderRightWidth: i < 9 ? 2 : 0,
                    borderColor: c.white,
                  }}
                />
              ))}
            </View>
            <View style={{ width: 44, flexDirection: 'row', gap: 2, justifyContent: 'flex-end' }}>
              {gift.map((t) => (
                <TankGlyph key={t.id} id={t.id} size={18} color={t.day <= N ? b.ink : '#C4C4CE'} />
              ))}
            </View>
          </View>
        );
      })}
    </View>
  );
}

function Frame({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <View style={{ paddingHorizontal: 6 }}>
        <T v="title3">{title}</T>
        <T v="caption" color={c.ink2}>
          {sub}
        </T>
      </View>
      <View style={{ width: W, backgroundColor: c.white, borderRadius: 28, padding: 20 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 16 }}>
          <T v="title3">100일 채우기</T>
          <T v="callout" color={c.ink3}>
            {N} / 100
          </T>
        </View>
        {children}
      </View>
    </View>
  );
}

export default function BoardLab() {
  if (!__DEV__) return <Redirect href="/" />;
  return (
    <ScrollView horizontal contentContainerStyle={{ padding: 16, gap: 18, backgroundColor: '#E9E9EF', alignItems: 'flex-start' }}>
      <Frame title="A 선물 길" sub="선물 7개를 잇는 길, 우파가 지금 자리에">
        <Road />
      </Frame>
      <Frame title="B 100칸 링" sub="100개 눈금이 한 바퀴, 가운데 큰 숫자">
        <Ring />
      </Frame>
      <Frame title="C 선물 목록" sub="받은 선물 ✓, 다음 선물만 진행 막대">
        <List />
      </Frame>
      <Frame title="D 열흘 막대" sub="열흘씩 한 줄, 칸 대신 이어진 막대">
        <Bars />
      </Frame>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  track: { position: 'absolute', top: 58, height: 4, borderRadius: 2, backgroundColor: '#E6E6EC' },
  station: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  note: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: r.lg, paddingHorizontal: 14, paddingVertical: 12, marginTop: 4 },
  ringIcon: { position: 'absolute', width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: r.lg, borderWidth: 1, borderColor: c.line, paddingHorizontal: 12, paddingVertical: 8 },
  rowArt: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  mini: { height: 6, borderRadius: 3, backgroundColor: c.white, marginTop: 6, overflow: 'hidden' },
  bar: { height: 16, borderRadius: 8, backgroundColor: c.fill, flexDirection: 'row', overflow: 'hidden' },
});
