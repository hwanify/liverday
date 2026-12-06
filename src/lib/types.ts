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
  /** '술 당길 때' 1분 숨 고르기를 끝까지 한 시각(ISO) */
  urges: string[];
  /** 이미 축하한 마일스톤 '연속 시작일#일 수' (다시 시작하면 또 축하) */
  celebrated: string[];
};

export const EMPTY_DATA: AppData = { version: 1, settings: null, checkins: {}, urges: [], celebrated: [] };
