/** 알림 계획 (순수 함수 · 웹/네이티브 공용 · 테스트 대상) */

export type NotifyKey = 'evening' | 'friday';
export type NotifyPrefs = Record<NotifyKey, boolean>;
export const DEFAULT_PREFS: NotifyPrefs = { evening: false, friday: false };

export const EVENING = { hour: 21, minute: 0 };
export const FRIDAY = { weekday: 6, hour: 17, minute: 30 }; // weekday: 1=일요일 … 6=금요일
/** 앱을 안 열면 7일 뒤엔 조용해진다 (계속 조르지 않기) */
export const EVENING_DAYS = 7;

export const TITLE = '간쉬는날';

const EVENING_LINES = [
  '오늘 하루 어땠어요? 10초만 기록하고 도장 받아요.',
  '간이 오늘 이야기 기다리고 있어요. 한 줄만 남겨줄래요?',
  '마신 날이어도 괜찮아요. 기록만 해도 잘한 거예요.',
  '오늘도 수고했어요. 자기 전에 체크 하나만!',
];

export const FRIDAY_LINE = '금요일이에요! 약속 있으면 첫 잔은 사이다로 시작해봐요.';

export function eveningLine(i: number): string {
  return EVENING_LINES[((i % EVENING_LINES.length) + EVENING_LINES.length) % EVENING_LINES.length];
}

/**
 * 앞으로 울릴 저녁 알림 시각들.
 * 오늘 이미 기록했거나 오늘 9시가 지났으면 내일부터.
 */
export function eveningTimes(now: Date, doneToday: boolean, days = EVENING_DAYS): Date[] {
  const out: Date[] = [];
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), EVENING.hour, EVENING.minute);
  const skipToday = doneToday || start.getTime() <= now.getTime();
  for (let i = skipToday ? 1 : 0; out.length < days; i++) {
    out.push(new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, EVENING.hour, EVENING.minute));
  }
  return out;
}
