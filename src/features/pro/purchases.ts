export type PlanId = 'annual' | 'monthly';

export const PLANS: { id: PlanId; label: string; price: number; per: string; trialDays: number }[] = [
  { id: 'annual', label: '연간', price: 29000, per: '년', trialDays: 7 },
  { id: 'monthly', label: '월간', price: 4900, per: '월', trialDays: 7 },
];

/** 결제 SDK(RevenueCat 등)를 감싸는 인터페이스. 앱 코드는 이것만 안다. */
export interface PurchasesAdapter {
  getIsPro(): Promise<boolean>;
  purchase(plan: PlanId): Promise<{ ok: boolean; message?: string }>;
  restore(): Promise<boolean>;
  onChange?(cb: (isPro: boolean) => void): () => void;
}

/** MVP: 결제 미연결. 항상 무료 사용자. */
export const noopPurchases: PurchasesAdapter = {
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
