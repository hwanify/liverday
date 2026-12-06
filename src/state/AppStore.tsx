import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { clearData, loadData, saveData } from '../lib/storage';
import { computeStats, Stats } from '../lib/stats';
import { AppData, CheckIn, EMPTY_DATA, Settings } from '../lib/types';

type Store = {
  loaded: boolean;
  data: AppData;
  stats: Stats | null;
  saveSettings: (s: Omit<Settings, 'updatedAt'>) => Promise<void>;
  upsertCheckIn: (c: Omit<CheckIn, 'updatedAt'>) => Promise<void>;
  /** 술 당길 때 1분 버티기 성공 */
  logUrge: () => Promise<void>;
  markCelebrated: (keys: string[]) => Promise<void>;
  /** 백업 불러오기: 지금 기록을 통째로 바꾼다 */
  replaceAll: (d: AppData) => Promise<void>;
  /** 모든 기록 지우기 */
  resetAll: () => Promise<void>;
};

const Ctx = createContext<Store | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [data, setData] = useState<AppData>(EMPTY_DATA);
  const latest = useRef<AppData>(EMPTY_DATA);

  useEffect(() => {
    loadData().then((d) => {
      latest.current = d;
      setData(d);
      setLoaded(true);
    });
  }, []);

  // 항상 최신 데이터 위에서 바꾼다 (연달아 저장해도 안 덮어쓰게)
  const commit = useCallback(async (fn: (d: AppData) => AppData) => {
    const next = fn(latest.current);
    latest.current = next;
    setData(next);
    await saveData(next);
  }, []);

  const saveSettings = useCallback(
    (s: Omit<Settings, 'updatedAt'>) =>
      commit((d) => ({ ...d, settings: { ...s, updatedAt: new Date().toISOString() } })),
    [commit],
  );

  // 다시 마신 날도 지우지 않고 날짜별로 남긴다.
  const upsertCheckIn = useCallback(
    (c: Omit<CheckIn, 'updatedAt'>) =>
      commit((d) => ({
        ...d,
        checkins: { ...d.checkins, [c.date]: { ...c, updatedAt: new Date().toISOString() } },
      })),
    [commit],
  );

  const logUrge = useCallback(
    () => commit((d) => ({ ...d, urges: [...d.urges, new Date().toISOString()].slice(-500) })),
    [commit],
  );

  const markCelebrated = useCallback(
    (keys: string[]) =>
      commit((d) => {
        const add = keys.filter((k) => !d.celebrated.includes(k));
        return add.length ? { ...d, celebrated: [...d.celebrated, ...add].slice(-200) } : d;
      }),
    [commit],
  );

  const replaceAll = useCallback((d: AppData) => commit(() => d), [commit]);

  const resetAll = useCallback(async () => {
    latest.current = EMPTY_DATA;
    setData(EMPTY_DATA);
    await clearData();
  }, []);

  const stats = useMemo(
    () => (data.settings ? computeStats(data.settings, data.checkins) : null),
    [data],
  );

  const value = useMemo(
    () => ({ loaded, data, stats, saveSettings, upsertCheckIn, logUrge, markCelebrated, replaceAll, resetAll }),
    [loaded, data, stats, saveSettings, upsertCheckIn, logUrge, markCelebrated, replaceAll, resetAll],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppStore(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAppStore must be used inside AppStoreProvider');
  return v;
}
