import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChatMsg } from './client';

/** 대화는 이 기기에만 최근 40개 */
const LOG_KEY = 'liverday:coach:log';

export function useCoachStore() {
  const [log, setLog] = useState<ChatMsg[]>([]);
  const [ready, setReady] = useState(false);
  const latest = useRef<ChatMsg[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(LOG_KEY)
      .then((l) => {
        const parsed = l ? (JSON.parse(l) as ChatMsg[]) : [];
        latest.current = Array.isArray(parsed) ? parsed : [];
        setLog(latest.current);
      })
      .catch(() => undefined)
      .finally(() => setReady(true));
  }, []);

  /** 더한 뒤의 대화를 돌려준다 */
  const append = useCallback(async (m: ChatMsg): Promise<ChatMsg[]> => {
    latest.current = [...latest.current, m].slice(-40);
    setLog(latest.current);
    await AsyncStorage.setItem(LOG_KEY, JSON.stringify(latest.current)).catch(() => undefined);
    return latest.current;
  }, []);

  const clear = useCallback(async () => {
    latest.current = [];
    setLog([]);
    await AsyncStorage.removeItem(LOG_KEY).catch(() => undefined);
  }, []);

  return { ready, log, append, clear };
}
