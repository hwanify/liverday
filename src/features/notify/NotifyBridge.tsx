import { useEffect } from 'react';
import { useStore } from '../../state/Store';
import { notifySupported, syncEvening, useNotifyTapRouting } from './notify';
import { useNotifyPrefs } from './prefs';

/** 화면 없이 알림만 맞춘다: 오늘 모든 습관을 기록했으면 오늘 저녁 알림은 빼기 */
export function NotifyBridge() {
  useNotifyTapRouting();
  const { loaded, habits, stats } = useStore();
  const { ready, prefs } = useNotifyPrefs();
  const doneToday = habits.length > 0 && habits.every((h) => stats[h.id] && !stats[h.id].pending);

  useEffect(() => {
    if (!notifySupported || !loaded || !ready || !prefs.evening) return;
    syncEvening(doneToday).catch(() => undefined);
  }, [loaded, ready, prefs.evening, doneToday]);

  return null;
}
