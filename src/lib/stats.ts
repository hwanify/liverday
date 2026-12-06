import { addDays, DateKey, diffDays, todayKey } from './date';
import type { CheckIn, Settings } from './types';

/** 한 번 마실 때 평균 소주 병 수(추정). 아낀 술값 계산에만 쓴다. */
export const BOTTLES_PER_SESSION = 1.5;

/** 0 지침 · 1 회복 중 · 2 보통 · 3 쌩쌩 · 4 반짝반짝 */
export type LiverLevel = 0 | 1 | 2 | 3 | 4;

export const LEVELS: { level: LiverLevel; name: string; from: number }[] = [
  { level: 0, name: '지침', from: 0 },
  { level: 1, name: '회복 중', from: 3 },
  { level: 2, name: '보통', from: 7 },
  { level: 3, name: '쌩쌩', from: 14 },
  { level: 4, name: '반짝반짝', from: 30 },
];

export function levelFor(streak: number): LiverLevel {
  let lv: LiverLevel = 0;
  for (const l of LEVELS) if (streak >= l.from) lv = l.level;
  return lv;
}

/** 쉬는 하루당 아끼는 술값(추정) */
export function moneyPerDay(settings: Settings): number {
  const sessionsPerWeek = Math.min(7, Math.max(0, settings.weeklyBottles) / BOTTLES_PER_SESSION);
  return (settings.costPerSession * sessionsPerWeek) / 7;
}

export type Stats = {
  today: DateKey;
  /** 지금 이어지고 있는 연속 간 쉬는 날 */
  streak: number;
  bestStreak: number;
  /** 시작일부터 오늘까지 간 쉬는 날 누적 (마신 날이 있어도 줄지 않음) */
  totalRestDays: number;
  drinkDays: number;
  savedMoney: number;
  savedBottles: number;
  level: LiverLevel;
  /** 오늘이나 어제 마신 기록이 있으면 해장 모드 */
  hangover: boolean;
  lastDrinkDate: DateKey | null;
  nextLevel: { name: string; daysLeft: number } | null;
};

/**
 * 체크인이 없는 날은 '간 쉬는 날'로 본다.
 * 마신 날(적당히/과음)만 연속 기록을 끊는다.
 */
export function computeStats(
  settings: Settings,
  checkins: Record<DateKey, CheckIn>,
  today: DateKey = todayKey(),
): Stats {
  const span = diffDays(settings.startDate, today);
  let run = 0;
  let best = 0;
  let rest = 0;
  let drink = 0;
  let lastDrink: DateKey | null = null;

  for (let i = 0; i <= span; i++) {
    const day = addDays(settings.startDate, i);
    const c = checkins[day];
    if (c && c.drink !== 'none') {
      drink++;
      run = 0;
      lastDrink = day;
    } else {
      rest++;
      run++;
      if (run > best) best = run;
    }
  }

  const bottlesPerDay = Math.max(0, settings.weeklyBottles) / 7;
  const perDay = moneyPerDay(settings);

  const level = levelFor(run);
  const next = LEVELS.find((l) => l.from > run);
  const hangover =
    lastDrink !== null && (lastDrink === today || lastDrink === addDays(today, -1));

  return {
    today,
    streak: run,
    bestStreak: best,
    totalRestDays: rest,
    drinkDays: drink,
    savedMoney: Math.round((rest * perDay) / 100) * 100,
    savedBottles: rest * bottlesPerDay,
    level,
    hangover,
    lastDrinkDate: lastDrink,
    nextLevel: next ? { name: next.name, daysLeft: next.from - run } : null,
  };
}

export type DayMark = {
  date: DateKey;
  dow: string;
  day: number;
  /** rest: 간 쉬는 날 · drink: 마신 날 · future: 아직 · before: 시작 전 */
  status: 'rest' | 'drink' | 'future' | 'before';
  today: boolean;
};

const DOW = ['월', '화', '수', '목', '금', '토', '일'];

/** 이번 주(월~일) 날짜별 상태 */
export function thisWeek(
  settings: Settings,
  checkins: Record<DateKey, CheckIn>,
  today: DateKey = todayKey(),
): DayMark[] {
  const [y, m, d] = today.split('-').map(Number);
  const mondayOffset = (new Date(y, m - 1, d).getDay() + 6) % 7;
  const monday = addDays(today, -mondayOffset);
  return DOW.map((dow, i) => {
    const date = addDays(monday, i);
    const c = checkins[date];
    const status: DayMark['status'] =
      date > today ? 'future' : date < settings.startDate ? 'before' : c && c.drink !== 'none' ? 'drink' : 'rest';
    return { date, dow, day: Number(date.slice(8)), status, today: date === today };
  });
}

/** 한 달 달력(월요일 시작). 앞쪽 빈칸은 null */
export function monthGrid(
  settings: Settings,
  checkins: Record<DateKey, CheckIn>,
  year: number,
  month: number, // 1~12
  today: DateKey = todayKey(),
): (DayMark | null)[] {
  const first = `${year}-${String(month).padStart(2, '0')}-01`;
  const lead = (new Date(year, month - 1, 1).getDay() + 6) % 7;
  const days = new Date(year, month, 0).getDate();
  const cells: (DayMark | null)[] = Array.from({ length: lead }, () => null);
  for (let i = 0; i < days; i++) {
    const date = addDays(first, i);
    const c = checkins[date];
    const status: DayMark['status'] =
      date > today ? 'future' : date < settings.startDate ? 'before' : c && c.drink !== 'none' ? 'drink' : 'rest';
    cells.push({ date, dow: DOW[(lead + i) % 7], day: i + 1, status, today: date === today });
  }
  return cells;
}

/** 날짜별 그날까지의 연속 쉰 날 (그날 마셨으면 0) */
export function streakByDate(
  settings: Settings,
  checkins: Record<DateKey, CheckIn>,
  today: DateKey = todayKey(),
): Record<DateKey, number> {
  const out: Record<DateKey, number> = {};
  const span = diffDays(settings.startDate, today);
  let run = 0;
  for (let i = 0; i <= span; i++) {
    const day = addDays(settings.startDate, i);
    const c = checkins[day];
    run = c && c.drink !== 'none' ? 0 : run + 1;
    out[day] = run;
  }
  return out;
}
