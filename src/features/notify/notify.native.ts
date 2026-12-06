import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Linking, Platform } from 'react-native';
import type { EnableResult } from './notify';
import { EVENING_DAYS, eveningLine, eveningTimes, FRIDAY, FRIDAY_LINE, NotifyKey, TITLE } from './plan';

export type { EnableResult } from './notify';

/** 네이티브: 기기 안에서 예약하는 로컬 알림만 쓴다 (서버·푸시 토큰 없음) */
export const notifySupported = true;

const CHANNEL = 'reminders';
const EVENING_ID = (i: number) => `checkin-evening-${i}`;
const FRIDAY_ID = 'friday-cheer';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: '기록 알림',
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

async function ensurePermission(): Promise<EnableResult> {
  await ensureChannel();
  const now = await Notifications.getPermissionsAsync();
  if (now.granted) return { ok: true };
  if (!now.canAskAgain) {
    return { ok: false, message: '알림 권한이 꺼져 있어요. 설정에서 간쉬는날 알림을 켜주세요.', openSettings: true };
  }
  const asked = await Notifications.requestPermissionsAsync();
  if (asked.granted) return { ok: true };
  return { ok: false, message: '알림을 허용하지 않았어요. 나중에 언제든 다시 켤 수 있어요.' };
}

async function cancelEvening() {
  await Promise.all(
    Array.from({ length: EVENING_DAYS + 1 }, (_, i) =>
      Notifications.cancelScheduledNotificationAsync(EVENING_ID(i)).catch(() => undefined),
    ),
  );
}

/** 저녁 알림을 다시 깐다: 오늘 기록했으면 오늘 건 빼고, 앞으로 7일치만 */
export async function syncEvening(doneToday: boolean) {
  await cancelEvening();
  const times = eveningTimes(new Date(), doneToday);
  await Promise.all(
    times.map((date, i) =>
      Notifications.scheduleNotificationAsync({
        identifier: EVENING_ID(i),
        content: { title: TITLE, body: eveningLine(date.getDate()), data: { url: '/checkin' } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: CHANNEL },
      }),
    ),
  );
}

async function scheduleFriday() {
  await Notifications.cancelScheduledNotificationAsync(FRIDAY_ID).catch(() => undefined);
  await Notifications.scheduleNotificationAsync({
    identifier: FRIDAY_ID,
    content: { title: TITLE, body: FRIDAY_LINE, data: { url: '/guide' } },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
      weekday: FRIDAY.weekday,
      hour: FRIDAY.hour,
      minute: FRIDAY.minute,
      channelId: CHANNEL,
    },
  });
}

export async function enableNotify(key: NotifyKey): Promise<EnableResult> {
  try {
    const perm = await ensurePermission();
    if (!perm.ok) return perm;
    if (key === 'friday') await scheduleFriday();
    // 저녁 알림은 NotifyBridge가 오늘 기록 여부를 보고 깐다
    return { ok: true };
  } catch {
    return { ok: false, message: '알림을 켜지 못했어요. 잠시 뒤 다시 해볼래요?' };
  }
}

export async function disableNotify(key: NotifyKey) {
  if (key === 'evening') await cancelEvening();
  else await Notifications.cancelScheduledNotificationAsync(FRIDAY_ID).catch(() => undefined);
}

export function openNotifySettings() {
  Linking.openSettings().catch(() => undefined);
}

function go(response: Notifications.NotificationResponse | null) {
  const url = response?.notification.request.content.data?.url;
  if (typeof url === 'string' && url.startsWith('/')) router.push(url as never);
}

/** 알림을 눌러 앱이 열리면 해당 화면으로 */
export function useNotifyTapRouting() {
  useEffect(() => {
    go(Notifications.getLastNotificationResponse());
    const sub = Notifications.addNotificationResponseReceivedListener(go);
    return () => sub.remove();
  }, []);
}
