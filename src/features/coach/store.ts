import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { todayKey } from '../../lib/date';
import type { ChatMsg } from './client';

/** 무료는 하루 3번 (Pro 무제한). 대화는 이 기기에만 최근 40개 */
export const FREE_PER_DAY = 3;
const LOG_KEY = 'liverday:coach:log';
const USE_KEY = 'liverday:coach:used';

export function useCoachStore() {
  const [log, setLog] = useState<ChatMsg[]>([]);
  const [used, setUsed] = useState(0);
  const [ready, setReady] = useState(false);
  const latest = useRef<ChatMsg[]>([]);

  useEffect(() => {
    Promise.all([AsyncStorage.getItem(LOG_KEY), AsyncStorage.getItem(USE_KEY)])
      .then(([l, u]) => {
        const parsed = l ? (JSON.parse(l) as ChatMsg[]) : [];
        latest.current = Array.isArray(parsed) ? parsed : [];
        setLog(latest.current);
        const uu = u ? (JSON.parse(u) as { day: string; n: number }) : null;
        setUsed(uu && uu.day === todayKey() ? uu.n : 0);
      })
      .catch(() => undefined)
      .finally(() => setReady(true));
  }, []);

  const append = useCallback(async (m: ChatMsg) => {
    latest.current = [...latest.current, m].slice(-40);
    setLog(latest.current);
    await AsyncStorage.setItem(LOG_KEY, JSON.stringify(latest.current)).catch(() => undefined);
  }, []);

  const countUse = useCallback(async () => {
    const day = todayKey();
    setUsed((n) => {
      const next = n + 1;
      AsyncStorage.setItem(USE_KEY, JSON.stringify({ day, n: next })).catch(() => undefined);
      return next;
    });
  }, []);

  const clear = useCallback(async () => {
    latest.current = [];
    setLog([]);
    await AsyncStorage.removeItem(LOG_KEY).catch(() => undefined);
  }, []);

  return { ready, log, used, append, countUse, clear };
}
