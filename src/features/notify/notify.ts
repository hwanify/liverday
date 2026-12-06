import type { NotifyKey } from './plan';

/**
 * 웹: 예약 알림이 없어서 기능을 숨긴다.
 * 네이티브 구현은 notify.native.ts (expo-notifications).
 */
export const notifySupported = false;

export type EnableResult = { ok: true } | { ok: false; message: string; openSettings?: boolean };

export async function enableNotify(_key: NotifyKey): Promise<EnableResult> {
  return { ok: false, message: '앱 버전에서 켤 수 있어요.' };
}

export async function disableNotify(_key: NotifyKey): Promise<void> {}

export async function syncEvening(_doneToday: boolean): Promise<void> {}

export function openNotifySettings() {}

/** 알림을 눌렀을 때 해당 화면으로 (웹은 없음) */
export function useNotifyTapRouting() {}
