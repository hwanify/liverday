import { Platform } from 'react-native';
import Purchases, { CustomerInfo, PURCHASES_ERROR_CODE, PurchasesPackage } from 'react-native-purchases';
import { noopPurchases, PlanId, PurchasesAdapter } from './purchases';

/** RevenueCat 대시보드의 Entitlement 이름 */
const ENTITLEMENT = 'pro';

/** 공개 SDK 키(비밀 아님). EAS 환경변수로 넣는다. 없으면 결제 없이 동작 */
const KEY = Platform.select({
  ios: process.env.EXPO_PUBLIC_RC_IOS_KEY,
  android: process.env.EXPO_PUBLIC_RC_ANDROID_KEY,
});

const isPro = (info: CustomerInfo) => info.entitlements.active[ENTITLEMENT] !== undefined;

async function packageFor(plan: PlanId): Promise<PurchasesPackage | null> {
  const offerings = await Purchases.getOfferings();
  const cur = offerings.current;
  if (!cur) return null;
  return plan === 'annual' ? cur.annual : cur.monthly;
}

/** 네이티브: RevenueCat (S3). 키가 없으면 결제 미연결 모드 */
export function createPurchasesAdapter(): PurchasesAdapter {
  if (!KEY) return noopPurchases;
  Purchases.configure({ apiKey: KEY });

  return {
    live: true,
    async getIsPro() {
      try {
        return isPro(await Purchases.getCustomerInfo());
      } catch {
        return false;
      }
    },
    async getPrices() {
      try {
        const cur = (await Purchases.getOfferings()).current;
        const out: Partial<Record<PlanId, string>> = {};
        if (cur?.annual) out.annual = cur.annual.product.priceString;
        if (cur?.monthly) out.monthly = cur.monthly.product.priceString;
        return out;
      } catch {
        return {};
      }
    },
    async purchase(plan) {
      try {
        const pkg = await packageFor(plan);
        if (!pkg) return { ok: false, message: '상품 정보를 불러오지 못했어요. 잠시 뒤 다시 해 주세요.' };
        const { customerInfo } = await Purchases.purchasePackage(pkg);
        return isPro(customerInfo) ? { ok: true } : { ok: false, message: '결제를 확인하지 못했어요. 구매 복원을 눌러 주세요.' };
      } catch (e) {
        const code = (e as { code?: PURCHASES_ERROR_CODE }).code;
        if (code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) return { ok: false };
        return { ok: false, message: '결제 중에 문제가 생겼어요. 돈은 나가지 않았어요.' };
      }
    },
    async restore() {
      try {
        return isPro(await Purchases.restorePurchases());
      } catch {
        return false;
      }
    },
    async userId() {
      try {
        return await Purchases.getAppUserID();
      } catch {
        return null;
      }
    },
    onChange(cb) {
      const l = (info: CustomerInfo) => cb(isPro(info));
      Purchases.addCustomerInfoUpdateListener(l);
      return () => {
        Purchases.removeCustomerInfoUpdateListener(l);
      };
    },
  };
}
