/** 자랑 카드 (인스타 스토리 1080×1920). 웹은 canvas, 앱은 view-shot */
export type CardData = {
  big: number;
  unit: string;
  caption: string;
  money: string;
  bottles: string;
  restDays: string;
};

export type ShareResult = 'shared' | 'downloaded' | 'failed';

export type StageHandle = { share: () => Promise<ShareResult> };

export const CARD_W = 1080;
export const CARD_H = 1920;
export const SHARE_LIVER_ID = 'share-liver';
export const CARD_FOOTER = 'hwanify.github.io/liverday';
export const RECEIPT_NOTE = '위 금액을 마시지 않고 아꼈음을 확인함.';

/** 자랑 카드 색 테마. 첫 번째(피치)는 무료, 나머지는 Pro */
export type CardThemeId = 'peach' | 'night' | 'mint' | 'sun';
export type CardTheme = {
  id: CardThemeId;
  name: string;
  pro: boolean;
  bg: [string, string, string];
  accent: string;
  ink: string;
  sub: string;
  footer: string;
  receipt: string;
  receiptInk: string;
  receiptSub: string;
  money: string;
  dash: string;
  stars?: boolean;
};

export const THEMES: CardTheme[] = [
  {
    id: 'peach', name: '피치', pro: false, bg: ['#FFD9CC', '#FFF3EE', '#FFF8F5'], accent: '#FF5D4F', ink: '#1F1B2D', sub: '#6D6880',
    footer: '#A7A2B4', receipt: '#FFFFFF', receiptInk: '#1F1B2D', receiptSub: '#6D6880', money: '#FF5D4F', dash: '#E4D9D4',
  },
  {
    id: 'night', name: '밤하늘', pro: true, bg: ['#2A2550', '#3B3168', '#1E1A38'], accent: '#FFC857', ink: '#FFFFFF', sub: 'rgba(255,255,255,0.74)',
    footer: 'rgba(255,255,255,0.55)', receipt: '#FFFFFF', receiptInk: '#1F1B2D', receiptSub: '#6D6880', money: '#7466F0', dash: '#E4E0F0', stars: true,
  },
  {
    id: 'mint', name: '민트', pro: true, bg: ['#C9F0E1', '#E9FAF3', '#F5FFFB'], accent: '#0F8F69', ink: '#163A31', sub: '#4D6C62',
    footer: '#8BA9A0', receipt: '#FFFFFF', receiptInk: '#163A31', receiptSub: '#5E7A71', money: '#0F8F69', dash: '#D5EAE2',
  },
  {
    id: 'sun', name: '햇살', pro: true, bg: ['#FFE3A3', '#FFF3D1', '#FFFAEC'], accent: '#D9621A', ink: '#3A2A12', sub: '#7A6440',
    footer: '#B9A27A', receipt: '#FFFFFF', receiptInk: '#3A2A12', receiptSub: '#7A6440', money: '#D9621A', dash: '#EFE2C4',
  },
];

export function findTheme(id: string | null | undefined): CardTheme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

/** 밤하늘 테마의 별 (1080 기준 좌표, 반지름) */
export const STARS: [number, number, number][] = [
  [120, 300, 5], [210, 520, 3], [930, 260, 6], [860, 470, 3], [980, 640, 4], [90, 760, 4],
  [300, 120, 3], [760, 110, 4], [990, 900, 3], [60, 1080, 3], [1010, 1210, 4], [150, 1260, 3],
];
