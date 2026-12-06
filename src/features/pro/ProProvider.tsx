import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { noopPurchases, PurchasesAdapter } from './purchases';

/**
 * 유료 기능은 전부 isPro 하나로 분리한다.
 * 2단계에서 noopPurchases 대신 RevenueCat 어댑터를 넣으면 된다.
 */
type ProState = { isPro: boolean; ready: boolean; adapter: PurchasesAdapter };

const Ctx = createContext<ProState>({ isPro: false, ready: false, adapter: noopPurchases });

export function ProProvider({
  children,
  adapter = noopPurchases,
}: {
  children: ReactNode;
  adapter?: PurchasesAdapter;
}) {
  const [isPro, setIsPro] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    adapter.getIsPro().then((v) => {
      setIsPro(v);
      setReady(true);
    });
    return adapter.onChange?.(setIsPro);
  }, [adapter]);

  const value = useMemo(() => ({ isPro, ready, adapter }), [isPro, ready, adapter]);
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
