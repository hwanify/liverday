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

/** 개발용 시안: 기록 탭 '하루 일기'에서 최근 날짜를 눈에 띄게 하는 세 가지 (배포 빌드에서는 홈으로) */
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

const rel = (d: DateKey) => {
  const n = diffDays(d, TODAY);
  return n === 0 ? '오늘' : n === 1 ? '어제' : n === 2 ? '그저께' : n < 7 ? `${n}일 전` : null;
};

/** 오늘부터 (또는 from 부터) 거꾸로: 그냥 지나간 날은 묶는다 */
type Item = { kind: 'day'; d: DateKey } | { kind: 'run'; from: DateKey; to: DateKey } | { kind: 'month'; label: string };
function diaryItems(start: DateKey, keepRecent = 0): Item[] {
  const out: Item[] = [];
  let run: DateKey[] = [];
  let month = start.slice(5, 7);
  const flush = () => {
    if (run.length === 1) out.push({ kind: 'day', d: run[0] });
    else if (run.length > 1) out.push({ kind: 'run', from: run[run.length - 1], to: run[0] });
    run = [];
  };
  for (let d = start; diffDays(HABIT.startDate, d) >= 0; d = addDays(d, -1)) {
    if (d.slice(5, 7) !== month) {
      flush();
      month = d.slice(5, 7);
      out.push({ kind: 'month', label: `${Number(month)}월` });
    }
    const st2 = state(d);
    const recent = diffDays(d, TODAY) < keepRecent;
    const plain = !recent && isKept(st2) && !LOGS[d]?.memo && !tankItemOf(nth(d));
    if (plain) run.push(d);
    else {
      flush();
      out.push({ kind: 'day', d });
    }
  }
  flush();
  return out;
}

function Node({ kind, size = 14 }: { kind: 'kept' | 'slip' | 'today'; size?: number }) {
  return (
    <View
      style={[
        { width: size, height: size, borderRadius: size / 2 },
        kind === 'kept' && { backgroundColor: b.deep },
        kind === 'slip' && { backgroundColor: c.white, borderWidth: 2, borderColor: '#CFCFD8' },
        kind === 'today' && { backgroundColor: c.white, borderWidth: 2, borderColor: b.deep, borderStyle: 'dashed' },
      ]}
    />
  );
}

/** 그날 내용: 상태 · 메모 · 선물 */
function DayBody({ d, big }: { d: DateKey; big?: boolean }) {
  const s = state(d);
  const n = nth(d);
  const gift = n ? tankItemOf(n) : undefined;
  if (s === 'today')
    return (
      <>
        <T v={big ? 'bodyStrong' : 'calloutStrong'}>아직 기록 전이에요</T>
        <TodayButtons />
      </>
    );
  return (
    <>
      <T v={big ? 'bodyStrong' : 'calloutStrong'}>{isKept(s) ? `참았어 · ${n}일째` : '했어'}</T>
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
    </>
  );
}

function TodayButtons({ wide }: { wide?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8, marginTop: wide ? 14 : 8 }}>
      <View style={[wide ? st.bigBtn : st.chipBtn, { backgroundColor: wide ? c.white : c.fill, flex: wide ? 1 : undefined }]}>
        <T v={wide ? 'bodyStrong' : 'captionStrong'}>했어</T>
      </View>
      <View style={[wide ? st.bigBtn : st.chipBtn, { backgroundColor: c.brand, flex: wide ? 2 : undefined }]}>
        <T v={wide ? 'bodyStrong' : 'captionStrong'} color={c.white}>
          {wide ? '오늘도 참았어' : '참았어'}
        </T>
      </View>
    </View>
  );
}

function Line({ left, node, children, band }: { left: ReactNode; node: ReactNode; children: ReactNode; band?: string }) {
  return (
    <View style={[{ flexDirection: 'row', gap: 14, paddingVertical: 10 }, band ? { backgroundColor: band, borderRadius: 20, marginHorizontal: -10, paddingHorizontal: 10 } : null]}>
      {left}
      <View style={{ width: 18, alignItems: 'center', paddingTop: 4 }}>{node}</View>
      <View style={{ flex: 1 }}>{children}</View>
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

function Timeline({ items, left = 48 }: { items: Item[]; left?: number }) {
  return (
    <View>
      <View style={[st.rail, { left: left + 14 + 8 }]} />
      {items.map((it, i) => {
        if (it.kind === 'month')
          return (
            <View key={i} style={{ paddingLeft: left + 18, paddingVertical: 8 }}>
              <T v="captionStrong" color={c.ink3}>
                {it.label}
              </T>
            </View>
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
        return (
          <Line key={i} left={<DateCol d={it.d} />} node={<Node kind={isKept(state(it.d)) ? 'kept' : state(it.d) === 'today' ? 'today' : 'slip'} />}>
            <DayBody d={it.d} />
          </Line>
        );
      })}
    </View>
  );
}

/* ---------- B1 오늘·어제는 큰 카드 ---------- */
function Cards() {
  const y = addDays(TODAY, -1);
  return (
    <View style={{ paddingHorizontal: 16 }}>
      <View style={[st.todayCard, { backgroundColor: b.tint }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <T v="title1" color={b.ink}>
              오늘
            </T>
            <T v="callout" color={c.ink2} style={{ marginTop: 2 }}>
              12월 10일 목요일 · 아직 기록 전
            </T>
          </View>
          <View style={st.todayArt}>
            <GrowBuddy buddy="pink" day={nth(y)} size={62} />
          </View>
        </View>
        <TodayButtons wide />
      </View>
      <View style={st.yCard}>
        <View style={[st.check, { backgroundColor: b.deep }]}>
          <Icon name="check" size={16} color={c.white} stroke={2.6} />
        </View>
        <View style={{ flex: 1 }}>
          <T v="title3">어제</T>
          <T v="caption" color={c.ink2} style={{ marginTop: 1 }}>
            12월 {Number(y.slice(8))}일 {dow(y)}요일 · 참았어 {nth(y)}일째
          </T>
        </View>
        <T v="captionStrong" color={c.ink3}>
          메모 +
        </T>
      </View>
      <T v="captionStrong" color={c.ink3} style={{ marginTop: 22, marginBottom: 4 }}>
        지난 날
      </T>
      <Timeline items={diaryItems(addDays(TODAY, -2)).slice(0, 6)} />
    </View>
  );
}

/* ---------- B2 최근 7일 줄 ---------- */
function Week() {
  const days = Array.from({ length: 7 }, (_, i) => addDays(TODAY, i - 6));
  const kept = days.filter((d) => isKept(state(d))).length;
  const cw = (CW - 28) / 7;
  return (
    <View style={{ paddingHorizontal: 16 }}>
      <View style={st.weekCard}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <T v="title3">최근 7일</T>
          <T v="callout" color={c.ink2}>
            <T v="calloutStrong" color={b.ink}>
              {kept}일
            </T>{' '}
            참았어요
          </T>
        </View>
        <View style={{ flexDirection: 'row', marginTop: 14 }}>
          {/* 이어 참은 날 사이 띠: 동그라미 뒤에 */}
          {days.map((d, i) =>
            i > 0 && isKept(state(days[i - 1])) && isKept(state(d)) ? (
              <View key={`bar${d}`} style={{ position: 'absolute', top: 38, left: (i - 0.5) * cw, width: cw, height: 8, backgroundColor: b.body }} />
            ) : null,
          )}
          {days.map((d) => {
            const s = state(d);
            return (
              <View key={d} style={{ width: cw, alignItems: 'center' }}>
                <T v="captionStrong" color={s === 'today' ? b.ink : c.ink3} style={{ height: 20 }}>
                  {s === 'today' ? '오늘' : dow(d)}
                </T>
                <View
                  style={[
                    st.weekDot,
                    isKept(s) && { backgroundColor: b.body },
                    s === 'slip' && { backgroundColor: c.white, borderWidth: 2, borderColor: '#D6D6DE' },
                    s === 'today' && { backgroundColor: c.white, borderWidth: 2, borderColor: b.deep, borderStyle: 'dashed', width: 46, height: 46, borderRadius: 23 },
                  ]}
                >
                  <T v="calloutStrong" color={s === 'slip' ? c.ink3 : c.ink}>
                    {Number(d.slice(8))}
                  </T>
                </View>
                {LOGS[d]?.memo ? <View style={[st.memoMark, { backgroundColor: b.ink }]} /> : <View style={{ height: 11 }} />}
              </View>
            );
          })}
        </View>
      </View>
      <View style={{ height: 14 }} />
      <Timeline items={diaryItems(TODAY).slice(0, 6)} />
    </View>
  );
}

/* ---------- B3 가까울수록 크게 ---------- */
function Near() {
  const items = diaryItems(TODAY, 3).slice(0, 8);
  return (
    <View style={{ paddingHorizontal: 16 }}>
      <View>
        <View style={[st.rail, { left: 64 + 14 + 8 }]} />
        {items.map((it, i) => {
          if (it.kind === 'month')
            return (
              <View key={i} style={{ paddingLeft: 64 + 18, paddingVertical: 8 }}>
                <T v="captionStrong" color={c.ink3}>
                  {it.label}
                </T>
              </View>
            );
          if (it.kind === 'run')
            return (
              <View key={i} style={{ opacity: 0.6 }}>
                <Line left={<View style={{ width: 64, alignItems: 'flex-end' }}><DateCol d={it.to} to={it.from} /></View>} node={<Node kind="kept" size={12} />}>
                  <T v="calloutStrong">{diffDays(it.from, it.to) + 1}일 내리 참았어요</T>
                </Line>
              </View>
            );
          const d = it.d;
          const ago = diffDays(d, TODAY);
          const label = rel(d);
          const s = state(d);
          const near = ago <= 1;
          return (
            <View key={i} style={{ opacity: ago < 7 ? 1 : 0.6 }}>
              <Line
                band={ago === 0 ? b.tint : undefined}
                left={
                  <View style={{ width: 64, alignItems: 'flex-end' }}>
                    <T v={ago === 0 ? 'title1' : ago === 1 ? 'title2' : 'calloutStrong'} color={ago === 0 ? b.ink : c.ink}>
                      {label ?? Number(d.slice(8))}
                    </T>
                    <T v="caption" color={c.ink3}>
                      {Number(d.slice(5, 7))}.{Number(d.slice(8))} {dow(d)}
                    </T>
                  </View>
                }
                node={<Node kind={isKept(s) ? 'kept' : s === 'today' ? 'today' : 'slip'} size={ago === 0 ? 20 : ago === 1 ? 16 : 13} />}
              >
                <View style={{ paddingTop: near ? 6 : 0 }}>
                  <DayBody d={d} big={near} />
                </View>
              </Line>
            </View>
          );
        })}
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
      <Frame title="B1 오늘·어제는 큰 카드" sub="오늘은 바로 누르는 큰 카드, 어제도 한 줄 카드로">
        <Cards />
      </Frame>
      <Frame title="B2 최근 7일 줄" sub="맨 위에 한 주를 크게, 이어 참은 날은 이어서">
        <Week />
      </Frame>
      <Frame title="B3 가까울수록 크게" sub="오늘·어제·그저께로 부르고, 지난 날은 작고 흐리게">
        <Near />
      </Frame>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 38, paddingLeft: 6, paddingRight: 12, borderRadius: 19, borderWidth: 1.5 },
  rail: { position: 'absolute', top: 18, bottom: 18, width: 2, backgroundColor: c.fill },
  chipBtn: { paddingHorizontal: 14, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  bigBtn: { height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  bubble: { marginTop: 8, alignSelf: 'flex-start', backgroundColor: c.fill, borderRadius: 14, borderTopLeftRadius: 4, paddingHorizontal: 12, paddingVertical: 8 },
  gift: { marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 14, paddingLeft: 10, paddingRight: 6, paddingVertical: 4 },
  todayCard: { borderRadius: r.xl, padding: 18 },
  todayArt: { width: 66, height: 66, borderRadius: 33, backgroundColor: c.white, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  yCard: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10, borderRadius: r.lg, borderWidth: 1, borderColor: c.line, paddingHorizontal: 14, paddingVertical: 14 },
  check: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  weekCard: { borderRadius: r.xl, borderWidth: 1, borderColor: c.line, padding: 14 },
  weekDot: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: c.fill, marginTop: 2 },
  memoMark: { width: 5, height: 5, borderRadius: 3, marginTop: 6 },
});
