import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { BuddyId, pickBuddies } from '../core/buddy';
import { habitStats, HabitStats } from '../core/garlic';
import type { HabitKind } from '../core/habits';
import { NAME_MAX } from '../core/habits';
import type { Data, Habit, Mark, Mood } from '../core/model';
import { EMPTY } from '../core/model';
import { clearData, loadData, saveData } from '../core/storage';
import { DateKey, todayKey } from '../lib/date';

export type NewHabit = { kind: HabitKind; name: string; perDay: number; minutes: number; startDate: DateKey; buddy?: BuddyId };

type Store = {
  loaded: boolean;
  data: Data;
  today: DateKey;
  /** 보관하지 않은 습관 (만든 순서) */
  habits: Habit[];
  /** 홈에서 보고 있는 습관 */
  active: Habit | null;
  stats: Record<string, HabitStats>;
  addHabits: (list: NewHabit[]) => Promise<string[]>;
  updateHabit: (id: string, patch: Partial<Pick<Habit, 'name' | 'perDay' | 'minutes' | 'startDate' | 'buddy'>>) => Promise<void>;
  setArchived: (id: string, archived: boolean) => Promise<void>;
  setActive: (id: string) => Promise<void>;
  /** 그날 참았어/했어. null 이면 기록을 지운다 (지난 날은 다시 참은 날로 센다) */
  mark: (id: string, date: DateKey, mark: Mark | null) => Promise<void>;
  setNote: (id: string, date: DateKey, note: { mood?: Mood | null; memo?: string }) => Promise<void>;
  markSeen: (id: string, garlic: number) => Promise<void>;
  markCelebrated: (keys: string[]) => Promise<void>;
  logUrge: () => Promise<void>;
  replaceAll: (d: Data) => Promise<void>;
  resetAll: () => Promise<void>;
};

const Ctx = createContext<Store | null>(null);

/** 자정이 지나거나 앱으로 돌아오면 오늘 날짜를 다시 잡는다 */
function useToday(): DateKey {
  const [today, setToday] = useState(todayKey);
  useEffect(() => {
    const check = () => setToday((t) => (t === todayKey() ? t : todayKey()));
    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5);
    const timer = setTimeout(check, next.getTime() - now.getTime());
    const sub = AppState.addEventListener('change', (s) => s === 'active' && check());
    return () => {
      clearTimeout(timer);
      sub.remove();
    };
  }, [today]);
  return today;
}

function uniqueId(kind: HabitKind, taken: Set<string>): string {
  if (kind !== 'custom' && !taken.has(kind)) return kind;
  for (let n = 2; ; n++) {
    const id = `${kind}-${n}`;
    if (!taken.has(id)) return id;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [data, setData] = useState<Data>(EMPTY);
  const latest = useRef<Data>(EMPTY);
  const today = useToday();

  useEffect(() => {
    loadData().then((d) => {
      latest.current = d;
      setData(d);
      setLoaded(true);
    });
  }, []);

  // 항상 최신 데이터 위에서 바꾼다 (연달아 저장해도 덮어쓰지 않게)
  const commit = useCallback(async (fn: (d: Data) => Data) => {
    const next = fn(latest.current);
    if (next === latest.current) return;
    latest.current = next;
    setData(next);
    await saveData(next);
  }, []);

  const addHabits = useCallback(
    async (list: NewHabit[]) => {
      const ids: string[] = [];
      await commit((d) => {
        const taken = new Set(d.habits.map((h) => h.id));
        const now = new Date().toISOString();
        // 고른 화면에서 정한 친구가 없으면, 지금 함께하는 습관들이 덜 쓰는 친구부터
        const auto = pickBuddies(
          d.habits.filter((h) => !h.archived).map((h) => h.buddy),
          list.length,
        );
        const added: Habit[] = list.map((n, i) => {
          const id = uniqueId(n.kind, taken);
          taken.add(id);
          ids.push(id);
          return {
            id,
            kind: n.kind,
            name: n.name.trim().slice(0, NAME_MAX) || '나의 습관',
            startDate: n.startDate,
            perDay: Math.max(0, Math.round(n.perDay)),
            minutes: Math.max(0, Math.round(n.minutes)),
            buddy: n.buddy ?? auto[i],
            archived: false,
            createdAt: now,
            // 같은 '술'이어도 사람마다 다른 선물이 나오게
            seed: Math.random().toString(36).slice(2, 12),
          };
        });
        const logs = { ...d.logs };
        for (const h of added) logs[h.id] = {};
        return { ...d, habits: [...d.habits, ...added], logs, active: d.active ?? added[0]?.id ?? null };
      });
      return ids;
    },
    [commit],
  );

  const updateHabit = useCallback<Store['updateHabit']>(
    (id, patch) =>
      commit((d) => ({
        ...d,
        habits: d.habits.map((h) =>
          h.id !== id
            ? h
            : {
                ...h,
                ...patch,
                name: patch.name !== undefined ? patch.name.trim().slice(0, NAME_MAX) || h.name : h.name,
                perDay: patch.perDay !== undefined ? Math.max(0, Math.round(patch.perDay)) : h.perDay,
                minutes: patch.minutes !== undefined ? Math.max(0, Math.round(patch.minutes)) : h.minutes,
              },
        ),
      })),
    [commit],
  );

  const setArchived = useCallback(
    (id: string, archived: boolean) =>
      commit((d) => {
        const habits = d.habits.map((h) => (h.id === id ? { ...h, archived } : h));
        const live = habits.filter((h) => !h.archived);
        const active = live.some((h) => h.id === d.active) ? d.active : (live[0]?.id ?? null);
        return { ...d, habits, active };
      }),
    [commit],
  );

  const setActive = useCallback((id: string) => commit((d) => (d.active === id ? d : { ...d, active: id })), [commit]);

  const mark = useCallback<Store['mark']>(
    (id, date, m) =>
      commit((d) => {
        const days = { ...(d.logs[id] ?? {}) };
        if (m === null) delete days[date];
        else days[date] = { ...days[date], mark: m, updatedAt: new Date().toISOString() };
        return { ...d, logs: { ...d.logs, [id]: days } };
      }),
    [commit],
  );

  const setNote = useCallback<Store['setNote']>(
    (id, date, note) =>
      commit((d) => {
        const days = { ...(d.logs[id] ?? {}) };
        const cur = days[date] ?? { mark: 'kept' as Mark, updatedAt: '' };
        const next = { ...cur, updatedAt: new Date().toISOString() };
        if (note.mood !== undefined) {
          if (note.mood === null) delete next.mood;
          else next.mood = note.mood;
        }
        if (note.memo !== undefined) {
          const t = note.memo.trim().slice(0, 500);
          if (t) next.memo = t;
          else delete next.memo;
        }
        days[date] = next;
        return { ...d, logs: { ...d.logs, [id]: days } };
      }),
    [commit],
  );

  const markSeen = useCallback(
    (id: string, garlic: number) => commit((d) => (d.seen[id] === garlic ? d : { ...d, seen: { ...d.seen, [id]: garlic } })),
    [commit],
  );

  const markCelebrated = useCallback(
    (keys: string[]) =>
      commit((d) => {
        const add = keys.filter((k) => !d.celebrated.includes(k));
        return add.length ? { ...d, celebrated: [...d.celebrated, ...add].slice(-2000) } : d;
      }),
    [commit],
  );

  const logUrge = useCallback(
    () => commit((d) => ({ ...d, urges: [...d.urges, new Date().toISOString()].slice(-500) })),
    [commit],
  );

  const replaceAll = useCallback((d: Data) => commit(() => d), [commit]);

  const resetAll = useCallback(async () => {
    latest.current = EMPTY;
    setData(EMPTY);
    await clearData();
  }, []);

  const habits = useMemo(() => data.habits.filter((h) => !h.archived), [data.habits]);
  const active = useMemo(() => habits.find((h) => h.id === data.active) ?? habits[0] ?? null, [habits, data.active]);
  const stats = useMemo(() => {
    const out: Record<string, HabitStats> = {};
    for (const h of data.habits) out[h.id] = habitStats(h, data.logs[h.id], today);
    return out;
  }, [data.habits, data.logs, today]);

  const value = useMemo<Store>(
    () => ({
      loaded,
      data,
      today,
      habits,
      active,
      stats,
      addHabits,
      updateHabit,
      setArchived,
      setActive,
      mark,
      setNote,
      markSeen,
      markCelebrated,
      logUrge,
      replaceAll,
      resetAll,
    }),
    [loaded, data, today, habits, active, stats, addHabits, updateHabit, setArchived, setActive, mark, setNote, markSeen, markCelebrated, logUrge, replaceAll, resetAll],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore must be used inside StoreProvider');
  return v;
}
