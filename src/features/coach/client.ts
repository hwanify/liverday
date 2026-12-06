import { CRISIS_REPLY, isCrisis } from './safety';
import { demoReply } from './demo';

export type ChatMsg = { role: 'user' | 'assistant'; text: string; at: string; demo?: boolean; crisis?: boolean };
/** 서버로 보내는 건 이 숫자들뿐 (이름·메모 같은 개인 정보 없음) */
export type CoachContext = { streak: number; totalRestDays: number; hangover: boolean; level: string };

/** 공개 주소만 (키 아님). 비어 있으면 체험용 답 */
const COACH_URL = process.env.EXPO_PUBLIC_COACH_URL ?? '';
export const COACH_LIVE = COACH_URL.length > 0;

export type CoachReply = { text: string; demo: boolean; crisis: boolean };

export async function askCoach(history: ChatMsg[], ctx: CoachContext): Promise<CoachReply> {
  const last = history[history.length - 1];
  if (last && isCrisis(last.text)) return { text: CRISIS_REPLY, demo: false, crisis: true };
  const turn = history.filter((m) => m.role === 'user').length;
  if (!COACH_LIVE) {
    await new Promise((r) => setTimeout(r, 700));
    return { text: demoReply(last?.text ?? '', ctx, turn), demo: true, crisis: false };
  }
  try {
    const r = await fetch(COACH_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        messages: history.slice(-10).map((m) => ({ role: m.role, content: m.text })),
        context: ctx,
      }),
    });
    if (!r.ok) throw new Error(String(r.status));
    const j = (await r.json()) as { reply?: string };
    if (!j.reply) throw new Error('empty');
    return { text: j.reply, demo: false, crisis: false };
  } catch {
    return {
      text: '지금은 연결이 잘 안 돼. 잠깐 뒤에 다시 얘기하자. 그동안 ‘술 당길 때’ 탭에서 1분 숨 고르기 해볼까?',
      demo: true,
      crisis: false,
    };
  }
}
