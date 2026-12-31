import { Redirect, router } from 'expo-router';
import { ReactNode, useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { dayState, DayState, keptDates, waitingGifts } from '../../core/garlic';
import type { DayLog, Habit, Mark } from '../../core/model';
import { seedOf, tankItemOf } from '../../core/tank';
import { addDays, DateKey, diffDays, formatKorean, fromKey } from '../../lib/date';
import { useStore } from '../../state/Store';
import { Btn } from '../../ui/Button';
import { Buddy, buddyOf } from '../../ui/buddy';
import { HabitChips } from '../../ui/HabitChips';
import { Page } from '../../ui/Page';
import { Sheet } from '../../ui/Sheet';
import { T } from '../../ui/T';
import { TankGlyph, TankItemArt } from '../../ui/Tank';
import { c, f, r } from '../../ui/tokens';

const DOW = ['일', '월', '화', '수', '목', '금', '토'];
/** 처음엔 이만큼, '더 보기'마다 이만큼 더 */
const PAGE = 40;
/** 이보다 오래된 날은 흐리게 */
const FADE_AFTER = 7;

const isKept = (st: DayState) => st === 'kept' || st === 'auto';

type Item = { kind: 'day'; d: DateKey } | { kind: 'run'; from: DateKey; to: DateKey } | { kind: 'month'; label: string };

/**
 * 하루 일기 줄: 오늘부터 시작일까지 거꾸로.
 * 메모·했어·선물 날이 아닌 '그냥 참은 날'은 이어진 만큼 한 줄로 묶는다 (open 에 있는 묶음은 펼침).
 * 달이 바뀌면 달 이름 줄.
 */
function diaryItems(h: Habit, logs: Record<DateKey, DayLog> | undefined, today: DateKey, nth: Map<DateKey, number>, open: Set<DateKey>): Item[] {
  const out: Item[] = [];
  if (diffDays(h.startDate, today) < 0) return out;
  let run: DateKey[] = [];
  let month = today.slice(0, 7);
  const flush = () => {
    if (run.length === 1 || (run.length > 1 && open.has(run[0]))) run.forEach((d) => out.push({ kind: 'day', d }));
    else if (run.length > 1) out.push({ kind: 'run', from: run[run.length - 1], to: run[0] });
    run = [];
  };
  for (let d = today; diffDays(h.startDate, d) >= 0; d = addDays(d, -1)) {
    if (d.slice(0, 7) !== month) {
      flush();
      month = d.slice(0, 7);
      const y = Number(month.slice(0, 4));
      out.push({ kind: 'month', label: `${y !== Number(today.slice(0, 4)) ? `${y}년 ` : ''}${Number(month.slice(5, 7))}월` });
    }
    const st = dayState(h, logs, d, today);
    const plain = d !== today && isKept(st) && !logs?.[d]?.memo && !tankItemOf(seedOf(h), nth.get(d) ?? 0);
    if (plain) run.push(d);
    else {
      flush();
      out.push({ kind: 'day', d });
    }
  }
  flush();
  return out;
}

/** 기록: 습관별 하루 일기. 날짜를 누르면 참았어/했어를 바꾸고 메모를 남긴다 */
export default function Records() {
  const { loaded, habits, active, data, today, mark, setNote, setActive, stats } = useStore();
  const [pick, setPick] = useState<string | null>(null);
  const [sel, setSel] = useState<DateKey | null>(null);
  const [memo, setMemo] = useState('');
  const [limit, setLimit] = useState(PAGE);
  const [open, setOpen] = useState<Set<DateKey>>(() => new Set());

  const habit = habits.find((h) => h.id === pick) ?? active;
  const logs = habit ? data.logs[habit.id] : undefined;

  /** 그날이 몇 번째 참은 날인지 */
  const nth = useMemo(() => {
    const m = new Map<DateKey, number>();
    if (habit) keptDates(habit, logs, today).forEach((d, i) => m.set(d, i + 1));
    return m;
  }, [habit, logs, today]);
  const items = useMemo(() => (habit ? diaryItems(habit, logs, today, nth, open) : []), [habit, logs, today, nth, open]);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  if (!habit) return <Redirect href="/onboarding" />;

  const st = stats[habit.id];
  const b = buddyOf(habit);
  const started = diffDays(habit.startDate, today) >= 0;
  const waiting = waitingGifts(habit.id, st.garlic, data.celebrated);

  const openDay = (key: DateKey) => {
    setSel(key);
    setMemo(logs?.[key]?.memo ?? '');
  };
  const close = async () => {
    if (sel && (logs?.[sel]?.memo ?? '') !== memo.trim()) await setNote(habit.id, sel, { memo });
    setSel(null);
  };
  const choose = async (m: Mark | null) => {
    if (!sel) return;
    await mark(habit.id, sel, m);
    if (memo.trim() && m !== null) await setNote(habit.id, sel, { memo });
    setSel(null);
  };
  const selState = sel ? dayState(habit, logs, sel, today) : null;
  const age = (d: DateKey) => diffDays(d, today);

  return (
    <Page tab header={false}>
      <View style={s.top}>
        <T v="title1">기록</T>
      </View>
      {habits.length > 1 ? (
        <View style={{ marginTop: 14 }}>
          <HabitChips
            habits={habits}
            activeId={habit.id}
            onPick={(id) => {
              setPick(id);
              setLimit(PAGE);
              setOpen(new Set());
            }}
            padding={20}
          />
        </View>
      ) : null}

      <View style={[s.summary, { backgroundColor: b.tint }]}>
        <Sum label="참은 날" value={`${st.garlic}일`} />
        <Sum label="최고 연속" value={`${st.best}일`} />
        <Sum label="했어" value={`${st.slips}일`} />
      </View>

      <View style={s.head}>
        <T v="title1">{Number(today.slice(5, 7))}월</T>
        <T v="callout" color={c.ink2} style={{ marginTop: 2 }}>
          {started ? '지금까지 이야기' : `${formatKorean(habit.startDate)}부터 시작해요`}
        </T>
      </View>

      <View style={s.list}>
        {items.length ? <View style={s.rail} /> : null}
        {items.slice(0, limit).map((it, i) => {
          if (it.kind === 'month')
            return (
              <View key={`m${i}`} style={s.month}>
                <T v="captionStrong" color={c.ink3}>
                  {it.label}
                </T>
              </View>
            );
          if (it.kind === 'run') {
            const n = diffDays(it.from, it.to) + 1;
            return (
              <Line
                key={it.to}
                faded={age(it.to) >= FADE_AFTER}
                label={`${n}일 내리 참았어요. 펼쳐 보기`}
                onPress={() => setOpen((o) => new Set(o).add(it.to))}
                left={<DateCol top={`${Number(it.from.slice(8))}~${Number(it.to.slice(8))}`} sub={`${Number(it.to.slice(5, 7))}월`} />}
                node={<Node kind="kept" buddy={b} />}
              >
                <T v="calloutStrong">{n}일 내리 참았어요</T>
                <T v="caption" color={c.ink2} style={{ marginTop: 1 }}>
                  {nth.get(it.from)}~{nth.get(it.to)}일째
                </T>
              </Line>
            );
          }
          const d = it.d;
          const ds = dayState(habit, logs, d, today);
          return (
            <Line
              key={d}
              faded={age(d) >= FADE_AFTER}
              label={`${formatKorean(d)} ${LABEL[ds]}`}
              // 오늘 줄은 안에 버튼이 있어서 줄 전체는 누르지 않는다
              onPress={ds === 'today' ? undefined : () => openDay(d)}
              footer={
                waiting.includes(nth.get(d) ?? 0) ? (
                  <GiftWaiting
                    buddy={b}
                    onPress={() => {
                      setActive(habit.id);
                      router.navigate('/');
                    }}
                  />
                ) : null
              }
              left={<DateCol top={String(Number(d.slice(8)))} sub={`${DOW[fromKey(d).getDay()]}요일`} />}
              node={<Node kind={isKept(ds) ? 'kept' : ds === 'today' ? 'today' : 'slip'} buddy={b} />}
            >
              <DayBody
                buddy={b}
                habit={habit}
                state={ds}
                n={nth.get(d) ?? 0}
                memo={logs?.[d]?.memo}
                boxed={waiting.includes(nth.get(d) ?? 0)}
                onKeep={() => mark(habit.id, d, 'kept')}
                onSlip={() => openDay(d)}
              />
            </Line>
          );
        })}
      </View>
      {items.length > limit ? <Btn title="더 보기" kind="text" size="md" onPress={() => setLimit((l) => l + PAGE)} style={{ marginTop: 4 }} /> : null}
      {items.length ? (
        <T v="caption" color={c.ink3} align="center" style={{ marginTop: 14 }}>
          날짜를 누르면 기록을 바꾸거나 메모를 남길 수 있어요
        </T>
      ) : null}

      <Sheet open={!!sel} onClose={close}>
        {sel && selState ? (
          <View>
            <T v="title2">{formatKorean(sel)}</T>
            <T v="callout" color={c.ink2} style={{ marginTop: 4 }}>
              {selState === 'before' || selState === 'future'
                ? '기록할 수 없는 날이에요'
                : selState === 'auto'
                  ? '기록이 없어서 참은 날로 셌어요'
                  : selState === 'today'
                    ? '오늘은 아직 기록 전이에요'
                    : selState === 'kept'
                      ? '참았어로 기록했어요'
                      : '했어로 기록했어요. 다른 날은 그대로예요'}
            </T>
            {selState !== 'before' && selState !== 'future' ? (
              <>
                <View style={[s.actions, { marginTop: 18 }]}>
                  <Btn title="했어" kind={selState === 'slip' ? 'dark' : 'secondary'} onPress={() => choose('slip')} style={{ flex: 1 }} />
                  <Btn title="참았어" kind={selState === 'kept' || selState === 'auto' ? 'primary' : 'secondary'} onPress={() => choose('kept')} style={{ flex: 1 }} />
                </View>
                <TextInput
                  value={memo}
                  onChangeText={(t) => setMemo(t.slice(0, 200))}
                  placeholder="한 줄 메모 (예: 회식에서 사이다로 버팀)"
                  placeholderTextColor={c.ink3}
                  style={s.memoInput}
                  accessibilityLabel="메모"
                />
                {logs?.[sel] && selState !== 'auto' ? (
                  <Btn title="기록 지우기" kind="text" size="md" onPress={() => choose(null)} style={{ marginTop: 6 }} />
                ) : null}
              </>
            ) : null}
          </View>
        ) : null}
      </Sheet>
    </Page>
  );
}

/** 그날 내용: 상태 · 메모 · 수조 선물 */
function DayBody({ buddy, habit, state, n, memo, boxed, onKeep, onSlip }: { buddy: Buddy; habit: Habit; state: DayState; n: number; memo?: string; /** 아직 안 연 선물 */ boxed: boolean; onKeep: () => void; onSlip: () => void }) {
  const gift = n > 0 ? tankItemOf(seedOf(habit), n) : undefined;
  if (state === 'today')
    return (
      <>
        <T v="calloutStrong">오늘</T>
        <T v="caption" color={c.ink2} style={{ marginTop: 1 }}>
          아직 기록 전이에요
        </T>
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 8 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="오늘 했어요" onPress={onSlip} style={({ pressed }) => [s.chipBtn, { backgroundColor: pressed ? '#E6E6EB' : c.fill }]}>
            <T v="captionStrong">했어</T>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="오늘 참았어요" onPress={onKeep} style={({ pressed }) => [s.chipBtn, { backgroundColor: pressed ? c.brandPress : c.brand }]}>
            <T v="captionStrong" color={c.white}>
              참았어
            </T>
          </Pressable>
        </View>
      </>
    );
  return (
    <>
      <T v="calloutStrong">{isKept(state) ? `참았어 · ${n}일째` : '했어'}</T>
      {state === 'slip' ? (
        <T v="caption" color={c.ink2} style={{ marginTop: 1 }}>
          {habit.kind === 'alcohol' ? '해장 모드였어요. 다른 날은 그대로예요' : '괜찮아요. 다른 날은 그대로예요'}
        </T>
      ) : null}
      {memo ? (
        <View style={s.bubble}>
          <T v="callout">{memo}</T>
        </View>
      ) : null}
      {gift && !boxed ? (
        <View style={[s.gift, { backgroundColor: gift.rarity === 'epic' ? '#FFF0C9' : buddy.tint }]}>
          <TankItemArt id={gift.id} buddy={buddy} k={gift.id === 'fish' ? 1.3 : gift.id === 'ship' ? 0.6 : 0.9} />
          <T v="captionStrong" color={gift.rarity === 'epic' ? '#B57814' : buddy.ink} style={{ flex: 1 }}>
            {gift.head}
          </T>
        </View>
      ) : null}
    </>
  );
}

/** 와 있는데 아직 안 연 선물 (무엇인지는 비밀). 줄 버튼 안에 버튼을 넣을 수 없어서 줄 아래에 따로 */
function GiftWaiting({ buddy, onPress }: { buddy: Buddy; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="깜짝 선물 열러 가기" onPress={onPress} style={({ pressed }) => [s.gift, s.giftWait, { backgroundColor: buddy.tint }, pressed && { opacity: 0.7 }]}>
      <TankGlyph id="gift" size={22} color={buddy.deep} cut={buddy.tint} />
      <T v="captionStrong" color={buddy.ink} style={{ flex: 1 }}>
        선물이 와 있어요. 열러 가기
      </T>
    </Pressable>
  );
}

function Node({ kind, buddy }: { kind: 'kept' | 'slip' | 'today'; buddy: Buddy }) {
  return (
    <View
      style={[
        s.node,
        kind === 'kept' && { backgroundColor: buddy.deep },
        kind === 'slip' && { backgroundColor: c.white, borderWidth: 2, borderColor: '#CFCFD8' },
        kind === 'today' && { backgroundColor: c.white, borderWidth: 2, borderColor: buddy.deep, borderStyle: 'dashed' },
      ]}
    />
  );
}

function DateCol({ top, sub }: { top: string; sub: string }) {
  return (
    <View style={s.dateCol}>
      <T v="calloutStrong" style={{ fontVariant: ['tabular-nums'] }}>
        {top}
      </T>
      <T v="caption" color={c.ink3}>
        {sub}
      </T>
    </View>
  );
}

/** 일기 한 줄: 날짜 · 점 · 내용. 일주일보다 오래된 날은 흐리게 */
function Line({ left, node, children, footer, faded, label, onPress }: { left: ReactNode; node: ReactNode; children: ReactNode; footer?: ReactNode; faded: boolean; label: string; onPress?: () => void }) {
  const inner = (
    <>
      {left}
      <View style={s.nodeCol}>{node}</View>
      <View style={{ flex: 1 }}>{children}</View>
    </>
  );
  if (!onPress) return <View style={[s.line, faded && { opacity: 0.5 }]}>{inner}</View>;
  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [s.line, faded && { opacity: 0.5 }, pressed && { backgroundColor: c.fill }]}>
        {inner}
      </Pressable>
      {footer}
    </>
  );
}

const LABEL: Record<DayState, string> = {
  before: '시작 전',
  future: '아직',
  kept: '참았어',
  auto: '참은 날',
  slip: '했어',
  today: '오늘, 기록 전',
};

function Sum({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1 }}>
      <T v="caption" color={c.ink3}>
        {label}
      </T>
      <T v="title2" style={{ marginTop: 2, fontVariant: ['tabular-nums'] }}>
        {value}
      </T>
    </View>
  );
}

const s = StyleSheet.create({
  top: { paddingHorizontal: 20, paddingTop: 20 },
  summary: { flexDirection: 'row', marginHorizontal: 16, marginTop: 18, padding: 18, borderRadius: r.lg },
  head: { paddingHorizontal: 20, marginTop: 24 },
  list: { paddingHorizontal: 16, marginTop: 10 },
  rail: { position: 'absolute', left: 16 + 6 + 48 + 14 + 7, top: 22, bottom: 22, width: 2, backgroundColor: c.fill },
  month: { paddingLeft: 6 + 48 + 14 + 18, paddingVertical: 8 },
  line: { flexDirection: 'row', gap: 14, paddingVertical: 10, paddingHorizontal: 6, borderRadius: r.md },
  dateCol: { width: 48, alignItems: 'flex-end' },
  nodeCol: { width: 16, alignItems: 'center', paddingTop: 4 },
  node: { width: 14, height: 14, borderRadius: 7 },
  chipBtn: { paddingHorizontal: 14, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  bubble: { marginTop: 8, alignSelf: 'flex-start', backgroundColor: c.fill, borderRadius: 14, borderTopLeftRadius: 4, paddingHorizontal: 12, paddingVertical: 8 },
  gift: { marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 6 },
  giftWait: { marginTop: -18, marginBottom: 10, marginLeft: 6 + 48 + 14 + 16 + 14, marginRight: 6, paddingVertical: 9 },
  actions: { flexDirection: 'row', gap: 8 },
  memoInput: {
    marginTop: 14,
    height: 48,
    borderRadius: r.md,
    backgroundColor: c.fill,
    paddingHorizontal: 14,
    fontFamily: f.regular,
    fontSize: 15,
    color: c.ink,
    outlineStyle: 'none',
  } as object,
});
