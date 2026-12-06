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
