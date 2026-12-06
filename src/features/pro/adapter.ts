import { noopPurchases, PurchasesAdapter } from './purchases';

/** 웹: 결제 없음 (지금 기능은 모두 무료로) */
export function createPurchasesAdapter(): PurchasesAdapter {
  return noopPurchases;
}
