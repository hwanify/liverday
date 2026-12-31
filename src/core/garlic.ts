import { addDays, DateKey, diffDays, fromKey, todayKey } from '../lib/date';
import type { DayLog, Habit, Mark } from './model';

/** 판 하나의 칸 수. 100칸을 채우면 졸업, 다음 판(시즌)으로 넘어간다 */
export const WALL = 100;

/** 판마다 수조 선물이 생기는 칸 (1부터 셈). 예전 이름: 황금 마늘 → 진주 (GOLD) */
export const GOLD = [1, 3, 7, 14, 30, 50, 100] as const;

export type HabitStats = {
  today: DateKey;
  /** 시작일이 오늘이거나 지났는지 */
  started: boolean;
  /** 참은 날 합계 (예전 이름 garlic). '했어'가 있어도 줄지 않는다 */
  garlic: number;
  /** 지금 이어지는 참은 날 (오늘 아직 안 눌렀으면 어제까지) */
  streak: number;
  best: number;
  /** '했어'로 기록한 날 수 */
  slips: number;
  todayMark: Mark | null;
  /** 오늘 칸이 아직 비어 있음 (참았어/했어 둘 다 안 누름) */
  pending: boolean;
  savedMoney: number;
  savedMinutes: number;
  /** 몇 번째 판인지 (1부터) */
  season: number;
  /** 이번 판에 찬 칸 (0~100) */
  filled: number;
  /** 다음 수조 선물 날 (참은 날 수) */
  nextGold: number;
  lastSlip: DateKey | null;
  /** 오늘이나 어제 '했어' → 위로 모드 (술이면 해장 모드) */
  comfort: boolean;
};

export function isGold(g: number): boolean {
  return g > 0 && (GOLD as readonly number[]).includes(((g - 1) % WALL) + 1);
}

export function seasonOf(garlic: number): { season: number; filled: number } {
  const season = garlic <= 0 ? 1 : Math.ceil(garlic / WALL);
  return { season, filled: Math.max(0, garlic - (season - 1) * WALL) };
}

export function nextGoldAfter(garlic: number): number {
  const base = Math.floor(Math.max(0, garlic) / WALL) * WALL;
  for (const g of GOLD) if (base + g > garlic) return base + g;
  return base + WALL + GOLD[0];
}

/**
 * 지난 날은 '했어' 기록이 없으면 참은 날로 자동으로 센다.
 * 오늘은 '오늘도 참았어'를 눌러야 센다.
 */
export function habitStats(h: Habit, logs: Record<DateKey, DayLog> | undefined, today: DateKey = todayKey()): HabitStats {
  const L = logs ?? {};
  const span = diffDays(h.startDate, today);
  let garlic = 0;
  let run = 0;
  let best = 0;
  let slips = 0;
  let lastSlip: DateKey | null = null;
  let todayMark: Mark | null = null;

  if (span >= 0) {
    let d = h.startDate;
    for (let i = 0; i < span; i++) {
      if (L[d]?.mark === 'slip') {
        slips++;
        run = 0;
        lastSlip = d;
      } else {
        garlic++;
        run++;
        if (run > best) best = run;
      }
      d = addDays(d, 1);
    }
    todayMark = L[today]?.mark ?? null;
    if (todayMark === 'kept') {
      garlic++;
      run++;
      if (run > best) best = run;
    } else if (todayMark === 'slip') {
      slips++;
      run = 0;
      lastSlip = today;
    }
  }

  const { season, filled } = seasonOf(garlic);
  return {
    today,
    started: span >= 0,
    garlic,
    streak: run,
    best,
    slips,
    todayMark,
    pending: span >= 0 && todayMark === null,
    savedMoney: garlic * Math.max(0, h.perDay),
    savedMinutes: garlic * Math.max(0, h.minutes),
    season,
    filled,
    nextGold: nextGoldAfter(garlic),
    lastSlip,
    comfort: lastSlip !== null && (lastSlip === today || lastSlip === addDays(today, -1)),
  };
}

/** 아직 축하하지 않은 진주. 여러 개가 한꺼번에 쌓였으면 가장 큰 것만 보여 주고 나머지는 같이 넘긴다 */
export function pendingGold(habitId: string, garlic: number, celebrated: string[]) {
  const keys: string[] = [];
  let top: number | null = null;
  for (let base = 0; base < garlic; base += WALL) {
    for (const g of GOLD) {
      const n = base + g;
      if (n > garlic) break;
      const key = `${habitId}#${n}`;
      if (!celebrated.includes(key)) {
        keys.push(key);
        top = n;
      }
    }
  }
  return { keys, top };
}

/** 와 있는데 아직 안 연 선물 날 (작은 날부터). 며칠 만에 돌아왔거나 지난 날부터 시작하면 여러 개일 수 있다 */
export function waitingGifts(habitId: string, garlic: number, celebrated: string[]): number[] {
  return GOLD.filter((n) => n <= garlic && !celebrated.includes(`${habitId}#${n}`));
}

/** 이 참은 날 수까지의 진주 키 전부 (옮겨 온 기록을 한꺼번에 축하하지 않게) */
export function goldKeysUpTo(habitId: string, garlic: number): string[] {
  return pendingGold(habitId, garlic, []).keys;
}

export type DayState = 'before' | 'future' | 'kept' | 'auto' | 'slip' | 'today';

/** 달력 한 칸: kept(눌러서 참음) · auto(기록 없이 지나가 참은 날로 셈) · slip · today(오늘, 아직 안 누름) */
export function dayState(h: Habit, logs: Record<DateKey, DayLog> | undefined, date: DateKey, today: DateKey = todayKey()): DayState {
  if (date < h.startDate) return 'before';
  if (date > today) return 'future';
  const m = logs?.[date]?.mark;
  if (m === 'slip') return 'slip';
  if (m === 'kept') return 'kept';
  return date === today ? 'today' : 'auto';
}

/**
 * 참은 날들의 날짜 (오래된 것부터). [k-1] 이 'k일째'가 된 날.
 * habitStats 와 같은 규칙: 지난 날은 '했어'만 빼고, 오늘은 '참았어'를 눌렀을 때만.
 */
export function keptDates(h: Habit, logs: Record<DateKey, DayLog> | undefined, today: DateKey = todayKey()): DateKey[] {
  const L = logs ?? {};
  const out: DateKey[] = [];
  const span = diffDays(h.startDate, today);
  if (span < 0) return out;
  let d = h.startDate;
  for (let i = 0; i < span; i++) {
    if (L[d]?.mark !== 'slip') out.push(d);
    d = addDays(d, 1);
  }
  if (L[today]?.mark === 'kept') out.push(today);
  return out;
}

/** 한 달 돌아보기: 그 달에 참은 날 수, 한 날 수, 한 날이 몰린 요일(0=일. 둘 이상이고 혼자 제일 많을 때만) */
export type MonthLook = { kept: number; slips: number; dow: number | null };

/** ym 은 'YYYY-MM'. 시작한 날부터, 오늘은 '참았어'를 눌렀을 때만 센다 (habitStats 와 같은 규칙) */
export function monthLook(h: Habit, logs: Record<DateKey, DayLog> | undefined, ym: string, today: DateKey = todayKey()): MonthLook {
  const first = `${ym}-01`;
  const byDow = [0, 0, 0, 0, 0, 0, 0];
  let kept = 0;
  let slips = 0;
  for (let d = first < h.startDate ? h.startDate : first; d.slice(0, 7) === ym && d <= today; d = addDays(d, 1)) {
    const st = dayState(h, logs, d, today);
    if (st === 'kept' || st === 'auto') kept++;
    else if (st === 'slip') {
      slips++;
      byDow[fromKey(d).getDay()]++;
    }
  }
  const top = Math.max(...byDow);
  const dow = top >= 2 && byDow.filter((n) => n === top).length === 1 ? byDow.indexOf(top) : null;
  return { kept, slips, dow };
}

const DOW_NAME = ['일', '월', '화', '수', '목', '금', '토'];

/** 달 이름 아래 한마디. 참은 날이 없는 달은 아무 말도 하지 않는다 (탓하지 않기) */
export function monthSays(m: MonthLook): string | null {
  if (!m.kept) return null;
  if (!m.slips) return `하루도 안 거르고 ${m.kept}일을 참았어요.`;
  return `${m.kept}일을 참았어요.${m.dow === null ? '' : ` 했던 날은 ${DOW_NAME[m.dow]}요일이 많았어요.`}`;
}
