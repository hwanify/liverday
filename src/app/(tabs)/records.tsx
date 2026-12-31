import { Redirect, router } from 'expo-router';
import { ReactNode, useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { dayState, DayState, HabitStats, keptDates, monthLook, monthSays, waitingGifts, WALL } from '../../core/garlic';
import type { DayLog, Habit, Mark } from '../../core/model';
import { duration, wonSay } from '../../core/format';
import { metGuests } from '../../core/guest';
import { seedOf, tankItemOf } from '../../core/tank';
import { GuestSheet } from '../../features/guests/GuestSheet';
import { addDays, DateKey, diffDays, formatKorean, fromKey } from '../../lib/date';
import { useStore } from '../../state/Store';
import { Btn } from '../../ui/Button';
import { Buddy, buddyOf } from '../../ui/buddy';
import { HabitTabs } from '../../ui/HabitTabs';
import { Icon } from '../../ui/Icon';
import { Page } from '../../ui/Page';
import { Sheet } from '../../ui/Sheet';
import { FONT_CAP, useFontScale } from '../../ui/fontScale';
import { T } from '../../ui/T';
import { TankItemArt } from '../../ui/Tank';
import { c, f } from '../../ui/tokens';

const DOW = ['일', '월', '화', '수', '목', '금', '토'];
/** 처음엔 이만큼, '더 보기'마다 이만큼 더 */
const PAGE = 40;
/** 이보다 오래된 날은 흐리게 */
const FADE_AFTER = 7;

const isKept = (st: DayState) => st === 'kept' || st === 'auto';

type Item = { kind: 'day'; d: DateKey } | { kind: 'run'; from: DateKey; to: DateKey } | { kind: 'month'; label: string; /** 그 달 돌아보기 한마디 */ say: string | null };

/**
 * 하루 일기 줄: 오늘부터 시작일까지 거꾸로.
 * 메모·했어·선물 날이 아닌 '그냥 참은 날'은 이어진 만큼 한 줄로 묶는다 (open 에 있는 묶음은 펼침).
 * 달이 바뀌면 달 이름 줄과 그 달 돌아보기 한마디.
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
      out.push({ kind: 'month', label: `${y !== Number(today.slice(0, 4)) ? `${y}년 ` : ''}${Number(month.slice(5, 7))}월`, say: monthSays(monthLook(h, logs, month, today)) });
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
  const [guests, setGuests] = useState(false);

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
  const met = metGuests(seedOf(habit), st.garlic);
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
        <View style={{ marginTop: 6 }}>
          <HabitTabs
            habits={habits}
            activeId={habit.id}
            onPick={(id) => {
              setPick(id);
              setLimit(PAGE);
              setOpen(new Set());
            }}
          />
        </View>
      ) : null}

      <T v="body" color={c.ink2} style={s.summary}>
        {summary(habit, st, today)}
      </T>
      {met.length ? (
        <Pressable accessibilityRole="button" onPress={() => setGuests(true)} style={({ pressed }) => [s.guests, pressed && { opacity: 0.5 }]}>
          <T v="bodyStrong">놀러 온 손님 {met.length}명</T>
          <Icon name="chevronRight" size={17} color={c.mute} />
        </Pressable>
      ) : null}
      {st.garlic >= WALL ? (
        <Pressable accessibilityRole="button" onPress={() => router.push(`/hundred?h=${encodeURIComponent(habit.id)}`)} style={({ pressed }) => [s.guests, pressed && { opacity: 0.5 }]}>
          <T v="bodyStrong">100일을 채운 날</T>
          <Icon name="chevronRight" size={17} color={c.mute} />
        </Pressable>
      ) : null}

      <View style={s.list}>
        {items.slice(0, limit).map((it, i) => {
          if (it.kind === 'month')
            return (
              <View key={`m${i}`} style={s.month}>
                <T v="title2">{it.label}</T>
                {it.say ? (
                  <T v="body" color={c.ink2} style={{ marginTop: 2 }}>
                    {it.say}
                  </T>
                ) : null}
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
                left={<DateCol top={`${Number(it.from.slice(8))}~${Number(it.to.slice(8))}`} />}
                node={<Node kind="kept" buddy={b} />}
              >
                <T v="body">{n}일 내리 참았어요</T>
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
              onPress={() => openDay(d)}
              footer={
                waiting.includes(nth.get(d) ?? 0) ? (
                  <GiftWaiting
                    onPress={() => {
                      setActive(habit.id);
                      router.navigate('/');
                    }}
                  />
                ) : null
              }
              left={<DateCol top={String(Number(d.slice(8)))} sub={DOW[fromKey(d).getDay()]} />}
              node={<Node kind={isKept(ds) ? 'kept' : ds === 'today' ? 'today' : 'slip'} buddy={b} />}
            >
              <DayBody
                buddy={b}
                habit={habit}
                state={ds}
                n={nth.get(d) ?? 0}
                memo={logs?.[d]?.memo}
                boxed={waiting.includes(nth.get(d) ?? 0)}
              />
            </Line>
          );
        })}
      </View>
      {items.length > limit ? <Btn title="더 보기" kind="text" size="md" onPress={() => setLimit((l) => l + PAGE)} style={{ marginTop: 4 }} /> : null}
      <GuestSheet open={guests} met={met} today={null} onClose={() => setGuests(false)} />

      <Sheet open={!!sel} onClose={close}>
        {sel && selState ? (
          <View>
            <T v="title2">{formatKorean(sel)}</T>
            {selState === 'auto' ? (
              <T v="callout" color={c.ink2} style={{ marginTop: 4 }}>
                기록이 없어서 참은 날로 셌어요
              </T>
            ) : null}
            {selState !== 'before' && selState !== 'future' ? (
              <>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 20 }}>
                  <Btn title="했어" kind={selState === 'slip' ? 'dark' : 'secondary'} onPress={() => choose('slip')} style={{ flex: 1 }} />
                  <Btn title="참았어" kind={selState === 'slip' ? 'secondary' : 'primary'} onPress={() => choose('kept')} style={{ flex: 1 }} />
                </View>
                <TextInput maxFontSizeMultiplier={FONT_CAP}
                  value={memo}
                  onChangeText={(t) => setMemo(t.slice(0, 200))}
                  placeholder="한 줄 메모"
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

/** 맨 위 한마디: 숫자판 대신 문장으로 */
function summary(h: Habit, st: HabitStats, today: DateKey): string {
  if (diffDays(h.startDate, today) < 0) return `${formatKorean(h.startDate)}부터 시작해요.`;
  if (!st.garlic) return '하루를 참으면 여기에 쌓여요.';
  const saved = st.savedMoney > 0 ? wonSay(st.savedMoney) : st.savedMinutes > 0 ? duration(st.savedMinutes) : null;
  const how = st.slips ? `${st.garlic}일을 참았고, 제일 길게는 ${st.best}일이에요.` : `하루도 안 거르고 ${st.garlic}일을 참았어요.`;
  return saved ? `${how}\n${saved}을 아꼈어요.` : how;
}

/** 그날 내용: 상태 · 메모 · 수조 선물 */
function DayBody({ buddy, habit, state, n, memo, boxed }: { buddy: Buddy; habit: Habit; state: DayState; n: number; memo?: string; /** 아직 안 연 선물 */ boxed: boolean }) {
  const gift = n > 0 && !boxed ? tankItemOf(seedOf(habit), n) : undefined;
  return (
    <>
      <T v="body" color={state === 'today' ? c.ink2 : c.ink}>
        {state === 'today' ? '오늘은 아직 안 적었어요' : isKept(state) ? `${n}일째 참았어요` : '했어요'}
      </T>
      {memo ? (
        <T v="callout" color={c.ink2} style={{ marginTop: 2 }}>
          {memo}
        </T>
      ) : null}
      {gift ? (
        <View style={s.gift}>
          <TankItemArt id={gift.id} buddy={buddy} k={gift.id === 'fish' ? 1.3 : gift.id === 'ship' ? 0.6 : 0.9} />
          <T v="callout" color={gift.rarity === 'epic' ? '#A2690C' : c.ink2} style={{ flex: 1 }}>
            {gift.head}
          </T>
        </View>
      ) : null}
    </>
  );
}

/** 와 있는데 아직 안 연 선물 (무엇인지는 비밀). 줄 버튼 안에 버튼을 넣을 수 없어서 줄 아래에 따로 */
function GiftWaiting({ onPress }: { onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.giftWait, pressed && { opacity: 0.5 }]}>
      <T v="calloutStrong" style={{ textDecorationLine: 'underline' }}>
        선물 열러 가기
      </T>
    </Pressable>
  );
}

/** 참은 날은 채운 점, 했어는 빈 점, 오늘(기록 전)은 비워 둔다 */
function Node({ kind, buddy }: { kind: 'kept' | 'slip' | 'today'; buddy: Buddy }) {
  if (kind === 'today') return <View style={s.node} />;
  return <View style={[s.node, kind === 'kept' ? { backgroundColor: buddy.deep } : { borderWidth: 1.5, borderColor: '#B9B9C2' }]} />;
}

function DateCol({ top, sub }: { top: string; sub?: string }) {
  const fs = useFontScale();
  return (
    <View style={[s.dateCol, fs > 1 && { width: Math.round(58 * fs) }]}>
      <T v="bodyStrong" style={{ fontVariant: ['tabular-nums'] }}>
        {top}
      </T>
      {sub ? (
        <T v="body" color={c.ink3}>
          {sub}
        </T>
      ) : null}
    </View>
  );
}

/** 일기 한 줄: 날짜 · 점 · 내용. 일주일보다 오래된 날은 흐리게 */
function Line({ left, node, children, footer, faded, label, onPress }: { left: ReactNode; node: ReactNode; children: ReactNode; footer?: ReactNode; faded: boolean; label: string; onPress: () => void }) {
  const inner = (
    <>
      {left}
      <View style={s.nodeCol}>{node}</View>
      <View style={{ flex: 1 }}>{children}</View>
    </>
  );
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

const s = StyleSheet.create({
  top: { paddingHorizontal: 24, paddingTop: 18 },
  summary: { paddingHorizontal: 24, marginTop: 10 },
  guests: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: 24, height: 44, alignSelf: 'flex-start' },
  list: { marginTop: 18 },
  month: { paddingHorizontal: 24, paddingTop: 22, paddingBottom: 6 },
  line: { flexDirection: 'row', gap: 12, paddingVertical: 10, paddingHorizontal: 24 },
  dateCol: { width: 58, flexDirection: 'row', gap: 6 },
  nodeCol: { width: 10, alignItems: 'center', paddingTop: 7.5 },
  node: { width: 9, height: 9, borderRadius: 5 },
  gift: { marginTop: 6, flexDirection: 'row', alignItems: 'center', gap: 10 },
  giftWait: { paddingLeft: 24 + 58 + 12 + 10 + 12, paddingBottom: 12, marginTop: -4 },
  memoInput: {
    marginTop: 18,
    height: 48,
    borderBottomWidth: 1.5,
    borderBottomColor: c.line,
    fontFamily: f.regular,
    fontSize: 16,
    color: c.ink,
    outlineStyle: 'none',
  } as object,
});
