import { addDays, DateKey, todayKey } from './date';
import { moneyPerDay } from './stats';
import type { CheckIn, Settings } from './types';

export type WeekBar = { label: string; from: DateKey; to: DateKey; rest: number; total: number };
export type DayPoint = { date: DateKey; day: number; saved: number; drink: boolean };

export type MonthReport = {
  year: number;
  month: number;
  /** 시작일~오늘 사이에 든 이번 달 날 수 */
  counted: number;
  rest: number;
  drink: number;
  heavy: number;
  money: number;
  bestRun: number;
  urges: number;
  weeks: WeekBar[];
  /** 아낀 돈 누적 (이번 달, 날짜별) */
  days: DayPoint[];
  /** 지난달 쉰 날 (비교용, 기록 범위 밖이면 null) */
  prevRest: number | null;
};

const ymKey = (y: number, m: number) => `${y}-${String(m).padStart(2, '0')}`;

function monthDays(y: number, m: number): DateKey[] {
  const first = `${ymKey(y, m)}-01`;
  const n = new Date(y, m, 0).getDate();
  return Array.from({ length: n }, (_, i) => addDays(first, i));
}

const isDrink = (c?: CheckIn) => !!c && c.drink !== 'none';

/** 한 달 리포트. 기록 없는 날은 쉰 날(앱 전체 규칙과 같음) */
export function monthReport(
  settings: Settings,
  checkins: Record<DateKey, CheckIn>,
  urges: string[],
  year: number,
  month: number,
  today: DateKey = todayKey(),
): MonthReport {
  const perDay = moneyPerDay(settings);
  const inRange = (d: DateKey) => d >= settings.startDate && d <= today;
  const all = monthDays(year, month);

  let rest = 0;
  let drink = 0;
  let heavy = 0;
  let run = 0;
  let bestRun = 0;
  let saved = 0;
  const days: DayPoint[] = [];
  for (const d of all) {
    if (!inRange(d)) continue;
    const c = checkins[d];
    if (isDrink(c)) {
      drink++;
      if (c!.drink === 'heavy') heavy++;
      run = 0;
    } else {
      rest++;
      run++;
      bestRun = Math.max(bestRun, run);
      saved += perDay;
    }
    days.push({ date: d, day: Number(d.slice(8)), saved: Math.round(saved / 100) * 100, drink: isDrink(c) });
  }

  // 월요일 시작 주 단위 (달 안의 날만)
  const weeks: WeekBar[] = [];
  let cur: WeekBar | null = null;
  for (const d of all) {
    const [y, m, dd] = d.split('-').map(Number);
    const monday = (new Date(y, m - 1, dd).getDay() + 6) % 7 === 0;
    if (!cur || monday) {
      cur = { label: `${weeks.length + 1}주`, from: d, to: d, rest: 0, total: 0 };
      weeks.push(cur);
    }
    cur.to = d;
    if (inRange(d)) {
      cur.total++;
      if (!isDrink(checkins[d])) cur.rest++;
    }
  }

  const prev = new Date(year, month - 2, 1);
  const prevDays = monthDays(prev.getFullYear(), prev.getMonth() + 1).filter(inRange);
  const prevRest = prevDays.length ? prevDays.filter((d) => !isDrink(checkins[d])).length : null;

  const key = ymKey(year, month);
  const urgeN = urges.filter((u) => {
    const t = new Date(u);
    return ymKey(t.getFullYear(), t.getMonth() + 1) === key;
  }).length;

  return {
    year,
    month,
    counted: days.length,
    rest,
    drink,
    heavy,
    money: Math.round(saved / 100) * 100,
    bestRun,
    urges: urgeN,
    weeks,
    days,
    prevRest,
  };
}

export const DOW_LABELS = ['월', '화', '수', '목', '금', '토', '일'];

/** 지금까지 요일별 마신 날 수 (월~일) */
export function drinkByWeekday(settings: Settings, checkins: Record<DateKey, CheckIn>, today: DateKey = todayKey()): number[] {
  const out = [0, 0, 0, 0, 0, 0, 0];
  for (const c of Object.values(checkins)) {
    if (!isDrink(c) || c.date < settings.startDate || c.date > today) continue;
    const [y, m, d] = c.date.split('-').map(Number);
    out[(new Date(y, m - 1, d).getDay() + 6) % 7]++;
  }
  return out;
}
