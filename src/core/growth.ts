import type { BuddyId } from './buddy';

/**
 * 우파 100일 성장 (docs/v7/GROWTH.md).
 * 모습은 '참은 날 합계'만으로 정하는 순수 함수라서 했어도 줄지 않고, 저장할 것도 없다.
 * 매일 조금씩 자라고, 진주 날(1·3·7·14·30·50·100)에는 한 걸음 더 자란다.
 * 100일이 넘으면 다 자란 모습 그대로.
 */
export const GROW_DAYS = 100;
export const GROW_KEYS = [1, 3, 7, 14, 30, 50, 100] as const;

export type Growth = {
  /** 0~100 (참은 날, 100에서 멈춤) */
  day: number;
  /** 몸 전체 크기 (1 = 다 자란 크기) */
  size: number;
  /** 몸 비율: 세로로 조금 길어지고 가로는 조금 날씬해짐 */
  stretchY: number;
  stretchX: number;
  /** 아가미 길이·굵기 (1 = 원래 그림). 아기 때는 짧은 싹, 다 자라면 원래보다 길고 풍성하게 */
  gillLen: number;
  gillWidth: number;
  /** 아가미가 위로 서는 정도(도). 어릴 땐 살짝 처지고, 자라면 위로 선다 */
  gillLift: number;
  /** 아가미 가닥이 부채처럼 퍼지는 정도(도). 위 가닥은 위로, 아래 가닥은 아래로 */
  gillSpread: number;
  /** 가닥 사이에 새로 돋는 작은 아가미 (0~1). 30일부터 위쪽, 50일부터 아래쪽 */
  gillExtra: number;
  gillExtra2: number;
  /** 꼬리 길이 (0~1). 노랑 우파는 원래 꼬리가 있어서 안 씀 */
  tail: number;
  /** 꼬리 끝이 말려 올라가는 정도(도) */
  tailCurl: number;
  /** 아기 때 아가미의 연한 색 (덮는 정도 0~1). 참을수록 원래 진한 색이 채워진다 */
  gillPale: number;
  /** 아가미 끝 작은 진주 (7일부터, 0~1) */
  pearlTip: number;
  /** 진주빛 (불투명도) */
  pearlGill: number;
  pearlBody: number;
  /** 100일 무렵의 아주 옅은 빛 */
  glow: number;
};

/** 친구마다 다 자랐을 때의 작은 개성 (자라는 폭에 곱함) */
const TRAIT: Record<BuddyId, { len: number; width: number; lift: number; spread: number; tail: number; pearl: number; glow: number }> = {
  /** 분홍: 아가미가 가장 풍성하게 */
  pink: { len: 1, width: 1.18, lift: 1, spread: 1, tail: 1, pearl: 1, glow: 1 },
  /** 보라: 길고 가늘게, 위로 곧게 */
  lavender: { len: 1.12, width: 0.92, lift: 1.25, spread: 0.85, tail: 1.1, pearl: 1.05, glow: 1 },
  /** 노랑: 아가미가 넓게 퍼지고 빛이 따뜻하게 */
  gold: { len: 0.95, width: 1.05, lift: 0.9, spread: 1.35, tail: 0, pearl: 1, glow: 1.25 },
  /** 민트: 위로 쓸어 올린 아가미, 진주빛이 맑게 */
  mint: { len: 1.05, width: 1, lift: 1.5, spread: 1.15, tail: 1, pearl: 1.1, glow: 0.9 },
};

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** 처음에 많이, 나중엔 천천히: 첫 30일에 변화의 절반 넘게 (쓰기 시작하자마자 자라는 게 보이게) */
const ease = (p: number) => 1 - Math.pow(1 - p, 2.2);
/** 이 진주 날을 지났으면 1 */
const past = (n: number, k: number) => (n >= k ? 1 : 0);
/** from 부터 to 까지 0→1 로 천천히 */
const ramp = (n: number, from: number, to: number) => clamp((n - from) / (to - from), 0, 1);

export function growthAt(kept: number, buddy: BuddyId): Growth {
  const n = clamp(Math.floor(kept), 0, GROW_DAYS);
  const t = TRAIT[buddy] ?? TRAIT.pink;
  const e = ease(n / GROW_DAYS);

  // 진주 날마다 한 걸음 더 (1: 첫 성장, 3: 아가미, 7: 첫 진주빛, 14: 꼬리, 30: 아가미 완성도, 50: 온몸 진주빛, 100: 완성)
  const lenGrow = 0.62 * e + 0.04 * past(n, 3) + 0.06 * past(n, 30) + 0.05 * past(n, 100);
  const widGrow = 0.22 * e + 0.05 * past(n, 30) + 0.03 * past(n, 100);
  const tail = n < 5 ? 0 : Math.min(1, 0.1 + 0.2 * ramp(n, 5, 14) + 0.28 * past(n, 14) + 0.34 * ramp(n, 14, 100) + 0.08 * past(n, 100));

  return {
    day: n,
    size: 0.8 + 0.17 * e + 0.015 * past(n, 1) + 0.015 * past(n, 50),
    stretchY: 0.94 + 0.06 * e + 0.01 * past(n, 14),
    stretchX: 1.03 - 0.04 * e,
    gillLen: 0.55 + lenGrow * t.len,
    gillWidth: 0.78 + widGrow * t.width,
    gillLift: -9 + (13 * e + 2 * past(n, 1) + 3 * past(n, 3)) * t.lift,
    gillSpread: -6 + (14 * e + 2 * past(n, 3) + 2 * past(n, 30)) * t.spread,
    gillExtra: n >= 30 ? 0.45 + 0.55 * ramp(n, 30, 70) : 0,
    gillExtra2: n >= 50 ? 0.4 + 0.6 * ramp(n, 50, 100) : 0,
    tail: t.tail ? tail * Math.min(1, t.tail) : 0,
    tailCurl: 16 - 30 * e - 6 * past(n, 14),
    gillPale: Math.max(0, 0.9 * Math.pow(1 - ramp(n, 0, 75), 1.5) - 0.05 * past(n, 3) - 0.05 * past(n, 7)),
    pearlTip: n < 7 ? 0 : Math.min(1, 0.55 + 0.35 * ramp(n, 7, 100) + 0.1 * past(n, 100)),
    // 진주빛은 색을 옅게 만들기도 해서 조금만 (자라며 진해진 아가미 색이 다시 바래 보이지 않게)
    pearlGill: n < 7 ? 0 : (0.06 + 0.1 * ramp(n, 7, 100) + 0.02 * past(n, 30) + 0.02 * past(n, 100)) * t.pearl,
    pearlBody: n < 50 ? 0 : (0.08 + 0.07 * ramp(n, 50, 100) + 0.03 * past(n, 100)) * t.pearl,
    glow: n < 50 ? 0 : (0.08 + 0.16 * ramp(n, 50, 100) + 0.08 * past(n, 100)) * t.glow,
  };
}

/** 이 참은 날이 진주 날(특별한 성장)인지 */
export function isGrowKey(kept: number): boolean {
  return (GROW_KEYS as readonly number[]).includes(kept);
}

/** 진주 날의 성장 한마디 */
const KEY_NOTE: Record<number, string> = {
  1: '첫 성장! 아가미가 기지개를 켰어요',
  3: '아가미가 한 뼘 펴졌어요',
  7: '아가미 끝에 첫 진주빛이 돌아요',
  14: '꼬리가 자라기 시작했어요',
  30: '아가미가 한층 풍성해졌어요',
  50: '온몸에 은은한 진주빛이 돌아요',
  100: '다 자랐어요. 진주빛 우파 완성!',
};

/** 평소엔 돌아가며 한 군데씩 */
const DAILY_NOTE = ['아가미가 조금 길어졌어요', '아가미가 살짝 더 펴졌어요', '키가 아주 조금 컸어요'];

/** 오늘(이 참은 날) 자란 곳 한 줄 */
export function growthNote(kept: number, buddy: BuddyId): string {
  const n = clamp(Math.floor(kept), 0, GROW_DAYS);
  if (n <= 0) return '첫 칸을 채우면 자라기 시작해요';
  if (n === 14 && buddy === 'gold') return '몸이 한층 단단해졌어요';
  if (KEY_NOTE[n]) return KEY_NOTE[n];
  const pool = [...DAILY_NOTE];
  if (growthAt(n, buddy).gillPale > 0) pool.push('아가미 색이 조금 진해졌어요');
  if (n > 14 && buddy !== 'gold') pool.push('꼬리가 조금 자랐어요');
  if (n > 7) pool.push('진주빛이 조금 진해졌어요');
  return pool[n % pool.length];
}

/** 다음 특별한 성장 날 (100일 다 자랐으면 null) */
export function nextGrowKey(kept: number): number | null {
  for (const k of GROW_KEYS) if (k > kept) return k;
  return null;
}

/** 다음 특별한 성장에서 바뀌는 것 (홈의 작은 안내) */
export const KEY_PREVIEW: Record<number, string> = {
  1: '첫 성장',
  3: '아가미 변화',
  7: '첫 진주빛',
  14: '꼬리 변화',
  30: '풍성한 아가미',
  50: '온몸 진주빛',
  100: '다 자란 모습',
};

/** 친구에 맞춘 이름 (노랑 우파는 원래 꼬리가 있어서 14일째엔 몸이 바뀜) */
export function keyPreview(k: number, buddy: BuddyId): string {
  if (k === 14 && buddy === 'gold') return '몸 변화';
  return KEY_PREVIEW[k] ?? '';
}

/** 하루만 더 참으면 특별한 성장일 때, 홈에서 미리 알려 주는 말 */
const KEY_SOON: Record<number, string> = {
  1: '오늘 참으면 첫 성장!',
  3: '오늘 참으면 아가미가 펴져요',
  7: '오늘 참으면 첫 진주빛!',
  14: '오늘 참으면 꼬리가 자라요',
  30: '오늘 참으면 아가미가 풍성해져요',
  50: '오늘 참으면 온몸에 진주빛!',
  100: '오늘 참으면 다 자라요',
};

export function keySoon(k: number, buddy: BuddyId): string {
  if (k === 14 && buddy === 'gold') return '오늘 참으면 몸이 단단해져요';
  return KEY_SOON[k] ?? '오늘 참으면 또 자라요';
}
