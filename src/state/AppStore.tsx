import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loadData, saveData } from '../lib/storage';
import { computeStats, Stats } from '../lib/stats';
import { AppData, CheckIn, EMPTY_DATA, Settings } from '../lib/types';

type Store = {
  loaded: boolean;
  data: AppData;
  stats: Stats | null;
  saveSettings: (s: Omit<Settings, 'updatedAt'>) => Promise<void>;
  upsertCheckIn: (c: Omit<CheckIn, 'updatedAt'>) => Promise<void>;
};

const Ctx = createContext<Store | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [data, setData] = useState<AppData>(EMPTY_DATA);

  useEffect(() => {
    loadData().then((d) => {
      setData(d);
      setLoaded(true);
    });
  }, []);

  const commit = useCallback(async (next: AppData) => {
    setData(next);
    await saveData(next);
  }, []);

  const saveSettings = useCallback(
    (s: Omit<Settings, 'updatedAt'>) =>
      commit({ ...data, settings: { ...s, updatedAt: new Date().toISOString() } }),
    [data, commit],
  );

  // 다시 마신 날도 덮어쓰거나 지우지 않고 날짜별로 남긴다.
  const upsertCheckIn = useCallback(
    (c: Omit<CheckIn, 'updatedAt'>) =>
      commit({
        ...data,
        checkins: { ...data.checkins, [c.date]: { ...c, updatedAt: new Date().toISOString() } },
      }),
    [data, commit],
  );

  const stats = useMemo(
    () => (data.settings ? computeStats(data.settings, data.checkins) : null),
    [data],
  );

  const value = useMemo(
    () => ({ loaded, data, stats, saveSettings, upsertCheckIn }),
    [loaded, data, stats, saveSettings, upsertCheckIn],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppStore(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAppStore must be used inside AppStoreProvider');
  return v;
}
