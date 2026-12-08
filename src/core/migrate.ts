import { isValidKey, todayKey } from '../lib/date';
import { goldKeysUpTo, habitStats } from './garlic';
import type { Data, DayLog, Habit } from './model';
import { EMPTY } from './model';

/** 옛 '간쉬는날' 저장 형식 (liverday:data:v1). 옮기기에만 쓴다 */
export type V1 = {
  settings?: { startDate?: unknown; weeklyBottles?: unknown; costPerSession?: unknown } | null;
  checkins?: Record<string, { drink?: unknown; mood?: unknown; memo?: unknown; updatedAt?: unknown }>;
  urges?: unknown;
};

const MOODS = ['great', 'good', 'meh', 'low', 'bad'];

/** 옛 계산식 그대로: 한 번에 1.5병, 주 n병 → 하루 몫. 100원 단위 */
export function v1PerDay(weeklyBottles: number, costPerSession: number): number {
  const sessions = Math.min(7, Math.max(0, weeklyBottles) / 1.5);
  return Math.round((Math.max(0, costPerSession) * sessions) / 7 / 100) * 100;
}

/** 옛 술 기록 → '술' 습관 하나. 안 마신 날은 참았어, 마신 날은 했어. 지난 축하는 다시 띄우지 않는다 */
export function migrateV1(v1: V1, now = new Date().toISOString(), today = todayKey()): Data {
  const s = v1.settings;
  const start = s && typeof s.startDate === 'string' && isValidKey(s.startDate) ? s.startDate : null;
  if (!s || !start) return EMPTY;
  const weekly = Number(s.weeklyBottles);
  const cost = Number(s.costPerSession);
  const habit: Habit = {
    id: 'alcohol',
    kind: 'alcohol',
    name: '술',
    startDate: start,
    perDay: Number.isFinite(weekly) && Number.isFinite(cost) ? v1PerDay(weekly, cost) : 7000,
    minutes: 0,
    buddy: 'pink',
    archived: false,
    createdAt: now,
  };
  const logs: Record<string, DayLog> = {};
  for (const [date, c] of Object.entries(v1.checkins ?? {})) {
    if (!isValidKey(date) || !c) continue;
    const updatedAt = typeof c.updatedAt === 'string' ? c.updatedAt : now;
    const extra: Partial<DayLog> = {};
    if (typeof c.mood === 'string' && MOODS.includes(c.mood)) extra.mood = c.mood as DayLog['mood'];
    if (typeof c.memo === 'string' && c.memo.trim()) extra.memo = c.memo.slice(0, 500);
    if (c.drink === 'none') logs[date] = { mark: 'kept', ...extra, updatedAt };
    else if (c.drink === 'moderate' || c.drink === 'heavy') logs[date] = { mark: 'slip', level: c.drink, ...extra, updatedAt };
  }
  const st = habitStats(habit, logs, today);
  return {
    ...EMPTY,
    habits: [habit],
    logs: { alcohol: logs },
    active: 'alcohol',
    seen: { alcohol: st.garlic },
    celebrated: goldKeysUpTo('alcohol', st.garlic),
    urges: Array.isArray(v1.urges) ? v1.urges.filter((x): x is string => typeof x === 'string').slice(-500) : [],
  };
}
