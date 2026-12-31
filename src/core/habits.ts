/** 끊고 싶은 습관 목록 (기본 8개 + 직접 만들기).  */
export type HabitKind =
  | 'alcohol'
  | 'smoking'
  | 'latenight'
  | 'delivery'
  | 'shortform'
  | 'shopping'
  | 'game'
  | 'sugar'
  | 'custom';

export type HabitPreset = {
  kind: HabitKind;
  /** 화면에 쓰는 짧은 이름 */
  name: string;
  /** 하루에 아끼는 돈 기본값(원). 0이면 돈 대신 시간 */
  perDay: number;
  /** 하루에 아끼는 시간 기본값(분) */
  minutes: number;
};

export const PRESETS: HabitPreset[] = [
  { kind: 'alcohol', name: '술', perDay: 7000, minutes: 0 },
  { kind: 'smoking', name: '담배', perDay: 4500, minutes: 0 },
  { kind: 'latenight', name: '야식', perDay: 6000, minutes: 0 },
  { kind: 'delivery', name: '배달음식', perDay: 8000, minutes: 0 },
  { kind: 'shortform', name: '숏폼', perDay: 0, minutes: 60 },
  { kind: 'shopping', name: '충동구매', perDay: 10000, minutes: 0 },
  { kind: 'game', name: '게임', perDay: 0, minutes: 60 },
  { kind: 'sugar', name: '단 것', perDay: 3000, minutes: 0 },
];

export const CUSTOM_PRESET: HabitPreset = { kind: 'custom', name: '', perDay: 0, minutes: 0 };

export const KINDS: HabitKind[] = [...PRESETS.map((p) => p.kind), 'custom'];

export function presetOf(kind: HabitKind): HabitPreset {
  return PRESETS.find((p) => p.kind === kind) ?? CUSTOM_PRESET;
}

/** 무료로 동시에 진행할 수 있는 습관 수 */
export const FREE_HABITS = 2;

/** 습관 이름 최대 글자 수 */
export const NAME_MAX = 12;
