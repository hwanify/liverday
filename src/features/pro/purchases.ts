export type PlanId = 'annual' | 'monthly';

export const PLANS: { id: PlanId; label: string; price: number; per: string; trialDays: number }[] = [
  { id: 'annual', label: '연간', price: 29000, per: '년', trialDays: 7 },
  { id: 'monthly', label: '월간', price: 4900, per: '월', trialDays: 7 },
];

/** 결제 SDK(RevenueCat 등)를 감싸는 인터페이스. 앱 코드는 이것만 안다. */
export interface PurchasesAdapter {
  /** 진짜 결제가 연결돼 있는지 (유료 화면 안내 문구가 달라진다) */
  live: boolean;
  getIsPro(): Promise<boolean>;
  /** 스토어 현지 가격 문자열 (없으면 앱에 적힌 가격) */
  getPrices?(): Promise<Partial<Record<PlanId, string>>>;
  purchase(plan: PlanId): Promise<{ ok: boolean; message?: string }>;
  restore(): Promise<boolean>;
  /** 결제 앱의 익명 사용자 ID. 서버가 구독을 직접 확인할 때만 쓴다 */
  userId?(): Promise<string | null>;
  onChange?(cb: (isPro: boolean) => void): () => void;
}

/** MVP: 결제 미연결. 항상 무료 사용자. */
export const noopPurchases: PurchasesAdapter = {
  live: false,
  async getIsPro() {
    return false;
  },
  async purchase() {
    return { ok: false, message: '결제는 곧 열려요.' };
  },
  async restore() {
    return false;
  },
};
