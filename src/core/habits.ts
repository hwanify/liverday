/** 끊고 싶은 습관 목록 (기본 8개 + 직접 만들기). 아이콘은 ui/icons.tsx 의 같은 이름. */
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
  /** 고르기 화면 아래 줄 설명 */
  hint: string;
  /** 하루에 아끼는 돈 기본값(원). 0이면 돈 대신 시간 */
  perDay: number;
  /** 하루에 아끼는 시간 기본값(분) */
  minutes: number;
};

export const PRESETS: HabitPreset[] = [
  { kind: 'alcohol', name: '술', hint: '혼술 · 회식 · 반주', perDay: 7000, minutes: 0 },
  { kind: 'smoking', name: '담배', hint: '연초 · 전자담배', perDay: 4500, minutes: 0 },
  { kind: 'latenight', name: '야식', hint: '밤 10시 이후 먹기', perDay: 6000, minutes: 0 },
  { kind: 'delivery', name: '배달음식', hint: '배달앱 주문', perDay: 8000, minutes: 0 },
  { kind: 'shortform', name: '숏폼', hint: '쇼츠 · 릴스 · 틱톡', perDay: 0, minutes: 60 },
  { kind: 'shopping', name: '충동구매', hint: '필요 없는 결제', perDay: 10000, minutes: 0 },
  { kind: 'game', name: '게임', hint: '늦게까지 하는 게임', perDay: 0, minutes: 60 },
  { kind: 'sugar', name: '단 것', hint: '과자 · 음료 · 디저트', perDay: 3000, minutes: 0 },
];

export const CUSTOM_PRESET: HabitPreset = { kind: 'custom', name: '', hint: '직접 이름 짓기', perDay: 0, minutes: 0 };

export const KINDS: HabitKind[] = [...PRESETS.map((p) => p.kind), 'custom'];

export function presetOf(kind: HabitKind): HabitPreset {
  return PRESETS.find((p) => p.kind === kind) ?? CUSTOM_PRESET;
}

/** 무료로 동시에 진행할 수 있는 습관 수 */
export const FREE_HABITS = 2;

/** 습관 이름 최대 글자 수 */
export const NAME_MAX = 12;
