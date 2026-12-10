import { Redirect } from 'expo-router';
import { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { dayState, DayState, keptDates } from '../core/garlic';
import { growthNote } from '../core/growth';
import type { DayLog, Habit } from '../core/model';
import { tankItemOf } from '../core/tank';
import { addDays, DateKey, diffDays, fromKey } from '../lib/date';
import { BUDDY, BUDDY_LIST } from '../ui/buddy';
import { Face } from '../ui/Face';
import { GrowBuddy } from '../ui/GrowBuddy';
import { Icon } from '../ui/Icon';
import { mix } from '../ui/Pond';
import { T } from '../ui/T';
import { TankGlyph, TankItemArt } from '../ui/Tank';
import { c, r } from '../ui/tokens';

/** 개발용 시안: 기록 탭 달력 대신 세 가지 (배포 빌드에서는 홈으로) */
const b = BUDDY.pink;
const W = 390;
const CW = W - 32;
const TODAY: DateKey = '2026-12-10';
const now = new Date().toISOString();
const HABIT: Habit = { id: 'alcohol', kind: 'alcohol', name: '술', perDay: 7000, minutes: 0, startDate: addDays(TODAY, -23), buddy: 'pink', archived: false, createdAt: now };
const LOGS: Record<DateKey, DayLog> = {
  [addDays(TODAY, -2)]: { mark: 'kept', memo: '회식에서 사이다로 버팀', updatedAt: now },
  [addDays(TODAY, -4)]: { mark: 'slip', memo: '친구 생일이라 마셨어', updatedAt: now },
  [addDays(TODAY, -11)]: { mark: 'slip', updatedAt: now },
  [addDays(TODAY, -16)]: { mark: 'kept', memo: '운동 다녀오니 덜 생각남', updatedAt: now },
};
const KEPT = keptDates(HABIT, LOGS, TODAY);
/** 그날이 몇 번째 참은 날인지 (참은 날이 아니면 0) */
const nth = (d: DateKey) => KEPT.indexOf(d) + 1;
const state = (d: DateKey): DayState => dayState(HABIT, LOGS, d, TODAY);
const isKept = (s: DayState) => s === 'kept' || s === 'auto';
const DOW = ['일', '월', '화', '수', '목', '금', '토'];
const dow = (d: DateKey) => DOW[fromKey(d).getDay()];
const md = (d: DateKey) => `${Number(d.slice(5, 7))}.${Number(d.slice(8))}`;

/* ---------- A 이어진 띠 달력 ---------- */
function Ribbon() {
  const y = 2026;
  const m = 12;
  const lead = new Date(y, m - 1, 1).getDay();
  const days = new Date(y, m, 0).getDate();
  const cells: (DateKey | null)[] = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= days; d++) cells.push(`${y}-${m}-${String(d).padStart(2, '0')}`);
  while (cells.length % 7) cells.push(null);
  const rows: (DateKey | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  const cw = CW / 7;
  const monthKept = cells.filter((d) => d && isKept(state(d))).length;
  const monthSlip = cells.filter((d) => d && state(d) === 'slip').length;
  return (
    <View style={{ paddingHorizontal: 16 }}>
      <View style={st.monthHead}>
        <View>
          <T v="title1">12월</T>
          <T v="callout" color={c.ink2} style={{ marginTop: 2 }}>
            참은 날 <T v="calloutStrong" color={b.ink}>{monthKept}</T> · 했어 {monthSlip}
          </T>
        </View>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <View style={st.arrowBtn}>
            <Icon name="chevronLeft" size={20} color={c.ink} />
          </View>
          <View style={[st.arrowBtn, { opacity: 0.35 }]}>
            <Icon name="chevronRight" size={20} color={c.ink} />
          </View>
        </View>
      </View>
      <View style={{ flexDirection: 'row', marginTop: 18, marginBottom: 4 }}>
        {DOW.map((d, i) => (
          <T key={d} v="captionStrong" color={i === 0 ? c.warmInk : c.ink3} align="center" style={{ width: cw }}>
            {d}
          </T>
        ))}
      </View>
      {rows.map((row, ri) => {
        // 한 주 안에서 이어 참은 날은 띠 하나로
        const runs: [number, number][] = [];
        let s = -1;
        row.forEach((d, i) => {
          const k = !!d && isKept(state(d));
          if (k && s < 0) s = i;
          if (!k && s >= 0) {
            runs.push([s, i - 1]);
            s = -1;
          }
        });
        if (s >= 0) runs.push([s, 6]);
        return (
          <View key={ri} style={{ height: 52, flexDirection: 'row' }}>
            {runs.map(([a, z]) => (
              <View key={a} style={{ position: 'absolute', left: a * cw + 3, width: (z - a + 1) * cw - 6, top: 5, height: 42, borderRadius: 21, backgroundColor: b.body }} />
            ))}
            {row.map((d, i) => {
              if (!d) return <View key={i} style={{ width: cw }} />;
              const s2 = state(d);
              const n = nth(d);
              const gift = n ? tankItemOf(n) : undefined;
              const off = s2 === 'future' || s2 === 'before';
              return (
                <View key={i} style={{ width: cw, alignItems: 'center', justifyContent: 'center' }}>
                  <View
                    style={[
                      st.ribbonDay,
                      s2 === 'slip' && { borderWidth: 1.5, borderColor: '#DADAE2' },
                      s2 === 'today' && { borderWidth: 1.5, borderColor: b.deep, borderStyle: 'dashed', backgroundColor: c.white },
                    ]}
                  >
                    <T v="calloutStrong" color={off ? c.mute : s2 === 'slip' ? c.ink3 : c.ink}>
                      {Number(d.slice(8))}
                    </T>
                  </View>
                  {gift ? (
                    <View style={st.giftBadge}>
                      <TankGlyph id={gift.id} size={13} color={b.ink} cut={c.white} />
                    </View>
                  ) : null}
                  {LOGS[d]?.memo ? <View style={[st.memoMark, { backgroundColor: s2 === 'slip' ? c.ink3 : b.ink }]} /> : null}
                </View>
              );
            })}
          </View>
        );
      })}
      <View style={st.legendRow}>
        <View style={st.legendItem}>
          <View style={{ width: 22, height: 12, borderRadius: 6, backgroundColor: b.body }} />
          <T v="caption" color={c.ink3}>
            이어 참은 날
          </T>
        </View>
        <View style={st.legendItem}>
          <View style={{ width: 12, height: 12, borderRadius: 6, borderWidth: 1.5, borderColor: '#DADAE2' }} />
          <T v="caption" color={c.ink3}>
            했어
          </T>
        </View>
        <View style={st.legendItem}>
          <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: b.ink }} />
          <T v="caption" color={c.ink3}>
            메모
          </T>
        </View>
      </View>
      <View style={st.memoCard}>
        {[addDays(TODAY, -2), addDays(TODAY, -4)].map((d, i) => (
          <View key={d} style={[st.memoLine, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: c.line }]}>
            <View style={[st.memoDate, { backgroundColor: state(d) === 'slip' ? c.fill : b.tint }]}>
              <T v="captionStrong" color={state(d) === 'slip' ? c.ink2 : b.ink}>
                {md(d)}
              </T>
            </View>
            <T v="callout" style={{ flex: 1 }}>
              {LOGS[d]?.memo}
            </T>
          </View>
        ))}
      </View>
    </View>
  );
}

/* ---------- B 하루 일기 ---------- */
type Item = { kind: 'today' } | { kind: 'day'; d: DateKey } | { kind: 'run'; from: DateKey; to: DateKey } | { kind: 'month'; label: string };
function diaryItems(): Item[] {
  const out: Item[] = [{ kind: 'today' }];
  let run: DateKey[] = [];
  let month = TODAY.slice(5, 7);
  const flush = () => {
    if (run.length === 1) out.push({ kind: 'day', d: run[0] });
    else if (run.length > 1) out.push({ kind: 'run', from: run[run.length - 1], to: run[0] });
    run = [];
  };
  for (let d = addDays(TODAY, -1); diffDays(HABIT.startDate, d) >= 0; d = addDays(d, -1)) {
    if (d.slice(5, 7) !== month) {
      flush();
      month = d.slice(5, 7);
      out.push({ kind: 'month', label: `${Number(month)}월` });
    }
    const s = state(d);
    const plain = isKept(s) && !LOGS[d]?.memo && !tankItemOf(nth(d));
    if (plain) run.push(d);
    else {
      flush();
      out.push({ kind: 'day', d });
    }
  }
  flush();
  return out;
}

function Node({ kind }: { kind: 'kept' | 'slip' | 'today' }) {
  return (
    <View
      style={[
        st.node,
        kind === 'kept' && { backgroundColor: b.deep },
        kind === 'slip' && { backgroundColor: c.white, borderWidth: 2, borderColor: '#CFCFD8' },
        kind === 'today' && { backgroundColor: c.white, borderWidth: 2, borderColor: b.deep, borderStyle: 'dashed' },
      ]}
    />
  );
}

function Diary() {
  const items = diaryItems().slice(0, 9);
  return (
    <View style={{ paddingHorizontal: 16 }}>
      <View style={st.monthHead}>
        <View>
          <T v="title1">12월</T>
          <T v="callout" color={c.ink2} style={{ marginTop: 2 }}>
            지금까지 이야기
          </T>
        </View>
      </View>
      <View style={{ marginTop: 14 }}>
        <View style={st.rail} />
        {items.map((it, i) => {
          if (it.kind === 'month')
            return (
              <View key={i} style={{ paddingLeft: 64, paddingVertical: 8 }}>
                <T v="captionStrong" color={c.ink3}>
                  {it.label}
                </T>
              </View>
            );
          if (it.kind === 'today')
            return (
              <Line key={i} left={<DateCol d={TODAY} />} node={<Node kind="today" />}>
                <T v="calloutStrong">오늘</T>
                <T v="caption" color={c.ink2} style={{ marginTop: 1 }}>
                  아직 기록 전이에요
                </T>
                <View style={{ flexDirection: 'row', gap: 6, marginTop: 8 }}>
                  <View style={[st.chipBtn, { backgroundColor: c.fill }]}>
                    <T v="captionStrong">했어</T>
                  </View>
                  <View style={[st.chipBtn, { backgroundColor: c.brand }]}>
                    <T v="captionStrong" color={c.white}>
                      참았어
                    </T>
                  </View>
                </View>
              </Line>
            );
          if (it.kind === 'run')
            return (
              <Line key={i} left={<DateCol d={it.to} to={it.from} />} node={<Node kind="kept" />}>
                <T v="calloutStrong">{diffDays(it.from, it.to) + 1}일 내리 참았어요</T>
                <T v="caption" color={c.ink2} style={{ marginTop: 1 }}>
                  {nth(it.from)}~{nth(it.to)}일째
                </T>
              </Line>
            );
          const d = it.d;
          const s = state(d);
          const n = nth(d);
          const gift = n ? tankItemOf(n) : undefined;
          return (
            <Line key={i} left={<DateCol d={d} />} node={<Node kind={isKept(s) ? 'kept' : 'slip'} />}>
              <T v="calloutStrong">{isKept(s) ? `참았어 · ${n}일째` : '했어'}</T>
              {s === 'slip' ? (
                <T v="caption" color={c.ink2} style={{ marginTop: 1 }}>
                  괜찮아요. 이날 칸만 비었어요
                </T>
              ) : null}
              {LOGS[d]?.memo ? (
                <View style={st.bubble}>
                  <T v="callout">{LOGS[d]?.memo}</T>
                </View>
              ) : null}
              {gift ? (
                <View style={[st.gift, { backgroundColor: b.tint }]}>
                  {gift.id === 'fish' ? <TankGlyph id="fish" size={26} color={b.deep} /> : <TankItemArt id={gift.id} buddy={b} k={0.9} />}
                  <T v="captionStrong" color={b.ink} style={{ flex: 1 }}>
                    {gift.head}
                  </T>
                  <GrowBuddy buddy="pink" day={n} size={40} />
                </View>
              ) : null}
            </Line>
          );
        })}
      </View>
    </View>
  );
}

function DateCol({ d, to }: { d: DateKey; to?: DateKey }) {
  return (
    <View style={{ width: 48, alignItems: 'flex-end' }}>
      <T v="calloutStrong" style={{ fontVariant: ['tabular-nums'] }}>
        {to ? `${Number(to.slice(8))}~${Number(d.slice(8))}` : Number(d.slice(8))}
      </T>
      <T v="caption" color={c.ink3}>
        {to ? `${md(to).split('.')[0]}월` : `${dow(d)}요일`}
      </T>
    </View>
  );
}

function Line({ left, node, children }: { left: ReactNode; node: ReactNode; children: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', gap: 14, paddingVertical: 10 }}>
      {left}
      <View style={{ width: 16, alignItems: 'center', paddingTop: 4 }}>{node}</View>
      <View style={{ flex: 1 }}>{children}</View>
    </View>
  );
}

/* ---------- C 날짜 줄 + 그날 카드 ---------- */
function Strip() {
  const sel = addDays(TODAY, -2);
  const days = Array.from({ length: 7 }, (_, i) => addDays(TODAY, i - 6));
  const n = nth(sel);
  // 한 달 한눈에: 작은 점
  const lead = new Date(2026, 11, 1).getDay();
  const dots: (DateKey | null)[] = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= 31; d++) dots.push(`2026-12-${String(d).padStart(2, '0')}`);
  return (
    <View style={{ paddingHorizontal: 16 }}>
      <View style={[st.monthHead, { alignItems: 'center' }]}>
        <T v="title2">12월 2주</T>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <View style={st.arrowBtn}>
            <Icon name="chevronLeft" size={20} color={c.ink} />
          </View>
          <View style={[st.arrowBtn, { opacity: 0.35 }]}>
            <Icon name="chevronRight" size={20} color={c.ink} />
          </View>
        </View>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 }}>
        {days.map((d) => {
          const s = state(d);
          const on = d === sel;
          return (
            <View key={d} style={[st.pill, on && { backgroundColor: c.brand }]}>
              <T v="caption" color={on ? 'rgba(255,255,255,0.7)' : c.ink3}>
                {dow(d)}
              </T>
              <T v="bodyStrong" color={on ? c.white : c.ink} style={{ marginTop: 2 }}>
                {Number(d.slice(8))}
              </T>
              <View
                style={[
                  st.pillDot,
                  isKept(s) && { backgroundColor: on ? b.body : b.deep },
                  s === 'slip' && { borderWidth: 1.5, borderColor: on ? 'rgba(255,255,255,0.6)' : '#CFCFD8' },
                  s === 'today' && { borderWidth: 1.5, borderColor: b.deep, borderStyle: 'dashed' },
                ]}
              />
            </View>
          );
        })}
      </View>

      <View style={st.dayCard}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={[st.dayArt, { backgroundColor: b.tint }]}>
            <GrowBuddy buddy="pink" day={n} size={64} />
          </View>
          <View style={{ flex: 1 }}>
            <T v="title3">12월 {Number(sel.slice(8))}일 {dow(sel)}요일</T>
            <T v="caption" color={b.ink} style={{ marginTop: 2 }}>
              {n}일째 참은 날
            </T>
          </View>
        </View>
        <View style={st.segment}>
          <View style={st.segItem}>
            <T v="calloutStrong" color={c.ink2}>
              했어
            </T>
          </View>
          <View style={[st.segItem, { backgroundColor: c.white, boxShadow: '0 1px 4px rgba(24,24,40,0.12)' }]}>
            <Icon name="check" size={16} color={b.ink} stroke={2.6} />
            <T v="calloutStrong" color={b.ink}>
              참았어
            </T>
          </View>
        </View>
        <View style={st.memoField}>
          <Icon name="pencil" size={16} color={c.ink3} />
          <T v="callout" style={{ flex: 1 }}>
            {LOGS[sel]?.memo}
          </T>
        </View>
        <View style={st.noteRow}>
          <Icon name="sparkle" size={14} color={b.ink} stroke={2} />
          <T v="caption" color={c.ink2}>
            이날 우파: {growthNote(n, 'pink')}
          </T>
        </View>
      </View>

      <View style={st.mini}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <T v="calloutStrong">12월 한눈에</T>
          <T v="caption" color={c.ink3}>
            참은 날 8 · 했어 1
          </T>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 10, gap: 6 }}>
          {dots.map((d, i) => {
            const s = d ? state(d) : null;
            return (
              <View
                key={i}
                style={[
                  st.miniDot,
                  !d && { backgroundColor: 'transparent' },
                  s && isKept(s) && { backgroundColor: b.body },
                  s === 'slip' && { backgroundColor: c.white, borderWidth: 1.5, borderColor: '#CFCFD8' },
                  s === 'today' && { backgroundColor: c.white, borderWidth: 1.5, borderColor: b.deep, borderStyle: 'dashed' },
                  d === sel && { borderWidth: 2, borderColor: c.ink },
                ]}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
}

const NAMES = ['술', '담배', '당', '숏폼'];
function Frame({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <View style={{ paddingHorizontal: 6 }}>
        <T v="title3">{title}</T>
        <T v="caption" color={c.ink2}>
          {sub}
        </T>
      </View>
      <View style={{ width: W, backgroundColor: c.white, borderRadius: 28, overflow: 'hidden', paddingBottom: 24 }}>
        <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
          <T v="title1">기록</T>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 20, marginTop: 14 }}>
          {BUDDY_LIST.map((x, i) => (
            <View key={x.id} style={[st.chip, { backgroundColor: i === 0 ? b.tint : c.fill, borderColor: i === 0 ? b.deep : 'transparent' }]}>
              <Face buddy={x} size={24} />
              <T v="calloutStrong" color={i === 0 ? c.ink : c.ink2}>
                {NAMES[i]}
              </T>
            </View>
          ))}
        </View>
        <View style={{ height: 18 }} />
        {children}
      </View>
    </View>
  );
}

export default function RecordsLab() {
  if (!__DEV__) return <Redirect href="/" />;
  return (
    <ScrollView horizontal contentContainerStyle={{ padding: 16, gap: 18, backgroundColor: '#E9E9EF', alignItems: 'flex-start' }}>
      <Frame title="A 이어진 띠 달력" sub="이어 참은 날이 띠 하나로, 선물 날·메모 표시">
        <Ribbon />
      </Frame>
      <Frame title="B 하루 일기" sub="날짜를 이야기처럼, 그냥 지나간 날은 묶어서">
        <Diary />
      </Frame>
      <Frame title="C 날짜 줄 + 그날 카드" sub="한 주를 넘기고, 고른 날을 바로 고쳐요">
        <Strip />
      </Frame>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 38, paddingLeft: 6, paddingRight: 12, borderRadius: 19, borderWidth: 1.5 },
  monthHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  arrowBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: c.fill, alignItems: 'center', justifyContent: 'center' },
  ribbonDay: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  giftBadge: { position: 'absolute', top: 0, right: 2, width: 19, height: 19, borderRadius: 10, backgroundColor: c.white, alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 3px rgba(24,24,40,0.15)' },
  memoMark: { position: 'absolute', bottom: 9, width: 5, height: 5, borderRadius: 3 },
  legendRow: { flexDirection: 'row', gap: 16, marginTop: 10, justifyContent: 'center' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  memoCard: { marginTop: 18, borderRadius: r.lg, borderWidth: 1, borderColor: c.line, paddingHorizontal: 14 },
  memoLine: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
  memoDate: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  rail: { position: 'absolute', left: 48 + 14 + 7, top: 18, bottom: 18, width: 2, backgroundColor: c.fill },
  node: { width: 14, height: 14, borderRadius: 7 },
  chipBtn: { paddingHorizontal: 14, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  bubble: { marginTop: 8, alignSelf: 'flex-start', backgroundColor: c.fill, borderRadius: 14, borderTopLeftRadius: 4, paddingHorizontal: 12, paddingVertical: 8 },
  gift: { marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 14, paddingLeft: 10, paddingRight: 6, paddingVertical: 4 },
  pill: { width: 46, height: 76, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  pillDot: { width: 8, height: 8, borderRadius: 4, marginTop: 6 },
  dayCard: { marginTop: 16, borderRadius: r.xl, borderWidth: 1, borderColor: c.line, padding: 16 },
  dayArt: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  segment: { flexDirection: 'row', marginTop: 14, backgroundColor: c.fill, borderRadius: 14, padding: 4 },
  segItem: { flex: 1, height: 40, borderRadius: 11, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center' },
  memoField: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10, backgroundColor: c.fill, borderRadius: 12, paddingHorizontal: 12, height: 46 },
  noteRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 },
  mini: { marginTop: 16, borderRadius: r.lg, backgroundColor: c.fill, padding: 14 },
  miniDot: { width: 14, height: 14, borderRadius: 7, backgroundColor: '#E4E4EA' },
});
