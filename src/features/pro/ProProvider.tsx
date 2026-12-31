import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { noopPurchases, PurchasesAdapter } from './purchases';

/**
 * 개발용 Pro 미리보기 ('나' 탭 버전을 5번 탭).
 * 개발 중이거나, 빌드할 때 EXPO_PUBLIC_PREVIEW=1 을 준 곳(시험용 웹, EAS 의 development·preview)에서만 켜진다.
 * 스토어에 올리는 빌드(EAS production)에는 이 값이 없어서 저절로 꺼진다. 손으로 바꾸지 않는다.
 */
export const PRO_PREVIEW_ENABLED = __DEV__ || process.env.EXPO_PUBLIC_PREVIEW === '1';
const PREVIEW_KEY = 'liverday:pro-preview';

/**
 * 유료 기능은 전부 isPro 하나로 분리한다.
 * 2단계에서 noopPurchases 대신 RevenueCat 어댑터를 넣으면 된다.
 */
type ProState = {
  isPro: boolean;
  /** 진짜로 구독 중인지. 쓸 때마다 돈이 드는 AI 대화만 이걸 본다 (isPro 는 결제 전엔 모두 true) */
  subscribed: boolean;
  /** Pro 를 팔고 있는지. 결제가 연결되기 전엔 false → 모든 기능 무료, Pro 카드·유료 화면은 숨긴다 */
  selling: boolean;
  ready: boolean;
  adapter: PurchasesAdapter;
  /** 개발용 미리보기로 켜진 상태인지 */
  preview: boolean;
  togglePreview: () => Promise<boolean>;
};

const Ctx = createContext<ProState>({
  isPro: false,
  subscribed: false,
  selling: false,
  ready: false,
  adapter: noopPurchases,
  preview: false,
  togglePreview: async () => false,
});

export function ProProvider({
  children,
  adapter = noopPurchases,
}: {
  children: ReactNode;
  adapter?: PurchasesAdapter;
}) {
  const [isPro, setIsPro] = useState(false);
  const [ready, setReady] = useState(false);
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    adapter.getIsPro().then((v) => {
      setIsPro(v);
      setReady(true);
    });
    return adapter.onChange?.(setIsPro);
  }, [adapter]);

  useEffect(() => {
    if (!PRO_PREVIEW_ENABLED) return;
    AsyncStorage.getItem(PREVIEW_KEY).then((v) => setPreview(v === '1'), () => undefined);
  }, []);

  const togglePreview = useCallback(async () => {
    if (!PRO_PREVIEW_ENABLED) return false;
    const next = !preview;
    setPreview(next);
    await AsyncStorage.setItem(PREVIEW_KEY, next ? '1' : '0').catch(() => undefined);
    return next;
  }, [preview]);

  const on = PRO_PREVIEW_ENABLED && preview;
  const value = useMemo(
    () => ({ isPro: isPro || on || !adapter.live, subscribed: isPro, selling: adapter.live || on, ready, adapter, preview: on, togglePreview }),
    [isPro, on, ready, adapter, togglePreview],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePro() {
  return useContext(Ctx);
}

/** 유료 기능 감싸기: isPro가 아니면 fallback(예: 잠금 카드)을 보여준다. */
export function ProGate({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  const { isPro } = usePro();
  return <>{isPro ? children : fallback}</>;
}
