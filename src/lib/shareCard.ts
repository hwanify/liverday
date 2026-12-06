/** 공유 카드 이미지 (네이티브는 2단계에서 react-native-view-shot으로) */
export type CardData = {
  big: number;
  unit: string;
  caption: string;
  money: string;
  bottles: string;
  restDays: string;
};

export const SHARE_LIVER_ID = 'share-liver';

export async function renderCard(_data: CardData): Promise<string | null> {
  return null;
}

export async function shareCard(_dataUrl: string): Promise<'shared' | 'downloaded' | 'unsupported'> {
  return 'unsupported';
}
