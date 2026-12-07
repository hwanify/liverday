import { Redirect } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { dayState, DayState } from '../../core/garlic';
import type { Mark } from '../../core/model';
import { DateKey, formatKorean } from '../../lib/date';
import { useStore } from '../../state/Store';
import { Btn } from '../../ui/Button';
import { Garlic } from '../../ui/Garlic';
import { Icon } from '../../ui/Icon';
import { Page } from '../../ui/Page';
import { Sheet } from '../../ui/Sheet';
import { T } from '../../ui/T';
import { c, f, r } from '../../ui/tokens';

const DOW = ['일', '월', '화', '수', '목', '금', '토'];
const pad = (n: number) => String(n).padStart(2, '0');

/** 기록: 습관별 달력. 날짜를 누르면 참았어/했어를 바꾸고 메모를 남긴다 */
export default function Records() {
  const { loaded, habits, active, data, today, mark, setNote, stats } = useStore();
  const [pick, setPick] = useState<string | null>(null);
  const [ym, setYm] = useState(() => ({ y: Number(today.slice(0, 4)), m: Number(today.slice(5, 7)) }));
  const [sel, setSel] = useState<DateKey | null>(null);
  const [memo, setMemo] = useState('');

  const habit = habits.find((h) => h.id === pick) ?? active;
  const logs = habit ? data.logs[habit.id] : undefined;

  const cells = useMemo(() => {
    if (!habit) return [];
    const lead = new Date(ym.y, ym.m - 1, 1).getDay();
    const days = new Date(ym.y, ym.m, 0).getDate();
    const out: ({ key: DateKey; day: number; state: DayState } | null)[] = Array.from({ length: lead }, () => null);
    for (let d = 1; d <= days; d++) {
      const key = `${ym.y}-${pad(ym.m)}-${pad(d)}`;
      out.push({ key, day: d, state: dayState(habit, logs, key, today) });
    }
    return out;
  }, [habit, logs, ym, today]);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  if (!habit) return <Redirect href="/onboarding" />;

  const st = stats[habit.id];
  const monthKept = cells.filter((x) => x && (x.state === 'kept' || x.state === 'auto')).length;
  const monthSlip = cells.filter((x) => x && x.state === 'slip').length;
  const thisMonth = ym.y === Number(today.slice(0, 4)) && ym.m === Number(today.slice(5, 7));
  const startYm = { y: Number(habit.startDate.slice(0, 4)), m: Number(habit.startDate.slice(5, 7)) };
  const atStart = ym.y < startYm.y || (ym.y === startYm.y && ym.m <= startYm.m);
  const move = (n: number) => setYm(({ y, m }) => ({ y: m + n > 12 ? y + 1 : m + n < 1 ? y - 1 : y, m: ((m + n + 11) % 12) + 1 }));
  const memos = cells.filter((x): x is NonNullable<typeof x> => !!x && !!logs?.[x.key]?.memo).reverse();

  const open = (key: DateKey) => {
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

  return (
    <Page tab header={false}>
      <View style={s.top}>
        <T v="title1">기록</T>
        {habits.length > 1 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, marginTop: 14 }}>
            {habits.map((h) => {
              const on = h.id === habit.id;
              return (
                <Pressable
                  key={h.id}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: on }}
                  onPress={() => setPick(h.id)}
                  style={[s.chip, on ? { backgroundColor: c.ink } : { backgroundColor: c.fill }]}
                >
                  <Icon name={h.kind} size={16} color={on ? c.white : c.ink2} stroke={2} />
                  <T v="calloutStrong" color={on ? c.white : c.ink2}>
                    {h.name}
                  </T>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}
      </View>

      <View style={s.summary}>
        <Sum label="모은 마늘" value={`${st.garlic}알`} />
        <Sum label="최고 연속" value={`${st.best}일`} />
        <Sum label="했어" value={`${st.slips}일`} />
      </View>

      <View style={s.monthHead}>
        <Pressable accessibilityRole="button" accessibilityLabel="이전 달" disabled={atStart} onPress={() => move(-1)} hitSlop={8} style={[s.arrow, atStart && { opacity: 0.25 }]}>
          <Icon name="chevronLeft" size={22} color={c.ink} />
        </Pressable>
        <T v="title3" style={{ fontVariant: ['tabular-nums'] }}>
          {ym.y}년 {ym.m}월
        </T>
        <Pressable accessibilityRole="button" accessibilityLabel="다음 달" disabled={thisMonth} onPress={() => move(1)} hitSlop={8} style={[s.arrow, thisMonth && { opacity: 0.25 }]}>
          <Icon name="chevronRight" size={22} color={c.ink} />
        </Pressable>
      </View>

      <View style={s.cal}>
        <View style={s.week}>
          {DOW.map((d, i) => (
            <T key={d} v="captionStrong" color={i === 0 ? c.warmInk : c.ink3} align="center" style={{ flex: 1 }}>
              {d}
            </T>
          ))}
        </View>
        <View style={s.days}>
          {cells.map((x, i) =>
            x ? (
              <Day key={x.key} day={x.day} state={x.state} memo={!!logs?.[x.key]?.memo} onPress={() => open(x.key)} />
            ) : (
              <View key={`e${i}`} style={s.cell} />
            ),
          )}
        </View>
        <T v="callout" color={c.ink2} align="center" style={{ marginTop: 14 }}>
          이번 달 참은 날 <T v="calloutStrong">{monthKept}일</T>
          {monthSlip ? ` · 했어 ${monthSlip}일` : ''}
        </T>
      </View>

      {memos.length ? (
        <View style={s.memoBox}>
          <T v="title3">이번 달 메모</T>
          {memos.map((x) => (
            <Pressable key={x.key} accessibilityRole="button" onPress={() => open(x.key)} style={s.memoRow}>
              <T v="captionStrong" color={c.ink3} style={{ width: 52 }}>
                {Number(x.key.slice(5, 7))}.{Number(x.key.slice(8))}
              </T>
              <T v="callout" style={{ flex: 1 }}>
                {logs?.[x.key]?.memo}
              </T>
            </Pressable>
          ))}
        </View>
      ) : (
        <T v="caption" color={c.ink3} align="center" style={{ marginTop: 18 }}>
          날짜를 누르면 기록을 바꾸거나 메모를 남길 수 있어요
        </T>
      )}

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
                      : '했어로 기록했어요. 이날 칸만 비어 있어요'}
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

function Day({ day, state, memo, onPress }: { day: number; state: DayState; memo: boolean; onPress: () => void }) {
  const kept = state === 'kept' || state === 'auto';
  const off = state === 'before' || state === 'future';
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${day}일 ${LABEL[state]}`} disabled={off} onPress={onPress} style={s.cell}>
      <View
        style={[
          s.dot,
          kept && { backgroundColor: c.brandSoft },
          state === 'slip' && { backgroundColor: c.warmSoft },
          state === 'today' && { borderWidth: 1.5, borderColor: c.brand, borderStyle: 'dashed' },
        ]}
      >
        {kept ? (
          <Garlic size={22} tone="solid" color={c.brand} line={c.brandSoft} />
        ) : (
          <T v="calloutStrong" color={off ? c.mute : state === 'slip' ? c.warmInk : c.ink} style={{ fontVariant: ['tabular-nums'] }}>
            {day}
          </T>
        )}
      </View>
      <T v="micro" color={kept ? c.brandInk : c.ink3} style={{ marginTop: 2, opacity: kept ? 1 : 0 }}>
        {day}
      </T>
      {memo ? <View style={s.memoDot} /> : null}
    </Pressable>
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
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 36, paddingHorizontal: 14, borderRadius: r.pill },
  summary: { flexDirection: 'row', marginHorizontal: 20, marginTop: 18, padding: 18, borderRadius: r.lg, backgroundColor: c.band },
  monthHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, marginTop: 22 },
  arrow: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  cal: { paddingHorizontal: 14, marginTop: 8 },
  week: { flexDirection: 'row', marginBottom: 6 },
  days: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 4 },
  dot: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  memoDot: { position: 'absolute', top: 4, right: '22%', width: 5, height: 5, borderRadius: 3, backgroundColor: c.gold },
  memoBox: { marginHorizontal: 20, marginTop: 22, padding: 18, borderRadius: r.lg, backgroundColor: c.band, gap: 4 },
  memoRow: { flexDirection: 'row', gap: 8, paddingVertical: 8 },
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
