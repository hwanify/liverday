import { useEffect } from 'react';
import { todayKey } from '../../lib/date';
import { useAppStore } from '../../state/AppStore';
import { notifySupported, syncEvening, useNotifyTapRouting } from './notify';
import { useNotifyPrefs } from './prefs';

/** 화면 없이 알림만 맞춘다: 오늘 기록하면 오늘 저녁 알림은 빼기 */
export function NotifyBridge() {
  useNotifyTapRouting();
  const { loaded, data } = useAppStore();
  const { ready, prefs } = useNotifyPrefs();
  const doneToday = Boolean(data.checkins[todayKey()]);

  useEffect(() => {
    if (!notifySupported || !loaded || !ready || !prefs.evening) return;
    syncEvening(doneToday).catch(() => undefined);
  }, [loaded, ready, prefs.evening, doneToday]);

  return null;
}
