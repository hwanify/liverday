import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { DEFAULT_PREFS, NotifyKey, NotifyPrefs } from './plan';

/** 알림 켜기/끄기 상태 (기기에만 저장) */
const KEY = 'liverday:notify';

let state: { ready: boolean; prefs: NotifyPrefs } = { ready: false, prefs: DEFAULT_PREFS };
const listeners = new Set<() => void>();
let loading: Promise<void> | null = null;

function emit(next: typeof state) {
  state = next;
  listeners.forEach((l) => l());
}

function load() {
  if (!loading) {
    loading = AsyncStorage.getItem(KEY)
      .then((raw) => {
        const p = raw ? (JSON.parse(raw) as Partial<NotifyPrefs>) : {};
        emit({ ready: true, prefs: { evening: p.evening === true, friday: p.friday === true } });
      })
      .catch(() => emit({ ready: true, prefs: DEFAULT_PREFS }));
  }
  return loading;
}

export async function setPref(key: NotifyKey, on: boolean) {
  await load();
  const prefs = { ...state.prefs, [key]: on };
  emit({ ready: true, prefs });
  await AsyncStorage.setItem(KEY, JSON.stringify(prefs));
}

function subscribe(l: () => void) {
  listeners.add(l);
  load();
  return () => {
    listeners.delete(l);
  };
}

export function useNotifyPrefs() {
  return useSyncExternalStore(subscribe, () => state, () => state);
}
