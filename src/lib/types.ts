import type { DateKey } from './date';

export type Settings = {
  /** 간 쉬는 날을 세기 시작한 날 */
  startDate: DateKey;
  /** 주 평균 음주량 (소주 병) */
  weeklyBottles: number;
  /** 한 번 마실 때 쓰는 돈 (원) */
  costPerSession: number;
  updatedAt: string;
};

export type DrinkLevel = 'none' | 'moderate' | 'heavy';
export type Mood = 'great' | 'good' | 'meh' | 'low' | 'bad';

/** 하루 체크인. 다시 마신 날도 지우지 않고 그대로 남긴다. */
export type CheckIn = {
  date: DateKey;
  drink: DrinkLevel;
  mood?: Mood;
  memo?: string;
  updatedAt: string;
};

export type AppData = {
  version: 1;
  settings: Settings | null;
  checkins: Record<DateKey, CheckIn>;
};

export const EMPTY_DATA: AppData = { version: 1, settings: null, checkins: {} };
