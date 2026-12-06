import type { DateKey } from './date';
import { todayKey } from './date';
import { dailyLine } from './lines';
import { levelFor, streakByDate } from './stats';
import type { CheckIn, Settings } from './types';

/** 칭찬 도장: '안 마심'으로 기록한 날마다 1개. 그날 간이 한 말도 같이 모인다. */
export type Stamp = { date: DateKey; no: number; line: string; streak: number };

export const BOARD_SIZE = 30;

export function collectStamps(settings: Settings, checkins: Record<DateKey, CheckIn>, today: DateKey = todayKey()): Stamp[] {
  const streaks = streakByDate(settings, checkins, today);
  return Object.values(checkins)
    .filter((c) => c.drink === 'none' && c.date >= settings.startDate && c.date <= today)
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .map((c, i) => {
      const streak = streaks[c.date] ?? 1;
      return { date: c.date, no: i + 1, streak, line: dailyLine(c.date, levelFor(streak)) };
    });
}

/** 7번째마다 특별 도장 (Pro는 금색으로) */
export const isSpecial = (no: number) => no % 7 === 0;
