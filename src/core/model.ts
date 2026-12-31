import type { DateKey } from '../lib/date';
import type { BuddyId } from './buddy';
import type { HabitKind } from './habits';

export type Mood = 'great' | 'good' | 'meh' | 'low' | 'bad';

export type Habit = {
  /** 기본 습관은 kind 와 같고, 직접 만든 건 'custom-<숫자>' */
  id: string;
  kind: HabitKind;
  name: string;
  /** 이날부터 센다. 지난 날짜로 정하면 그동안은 참은 날로 채워진다 */
  startDate: DateKey;
  /** 하루에 아끼는 돈(원) */
  perDay: number;
  /** 하루에 아끼는 시간(분) */
  minutes: number;
  /** 같이 하는 루파 친구 (색·그림). 옛 기록은 불러올 때 순서대로 붙인다 */
  buddy: BuddyId;
  /** 보관하면 홈·목록에서 빠지고 기록은 남는다 */
  archived: boolean;
  createdAt: string;
  /** 깜짝 선물 씨앗 (만들 때 한 번 뽑음). 옛 습관은 없어서 id 를 쓴다 → core/tank.ts seedOf */
  seed?: string;
};

/** kept: 오늘도 참았어 · slip: 했어 */
export type Mark = 'kept' | 'slip';

export type DayLog = {
  mark: Mark;
  /** 술을 마신 날의 정도 (옛 기록에서 옮겨 옴) */
  level?: 'moderate' | 'heavy';
  mood?: Mood;
  memo?: string;
  updatedAt: string;
};

export type Data = {
  version: 2;
  habits: Habit[];
  /** 습관 id → 날짜 → 기록. 기록 없는 지난 날은 참은 날로 센다 */
  logs: Record<string, Record<DateKey, DayLog>>;
  /** 홈에서 보고 있는 습관 */
  active: string | null;
  /** 습관 id → 홈에서 마지막으로 보여 준 참은 날 수 (새로 채운 칸만 움직이게) */
  seen: Record<string, number>;
  /** 상자를 열어 본 선물 '습관id#참은날수' */
  celebrated: string[];
  /** 참기(SOS) 숨 고르기를 끝까지 한 시각(ISO) */
  urges: string[];
};

export const EMPTY: Data = { version: 2, habits: [], logs: {}, active: null, seen: {}, celebrated: [], urges: [] };
