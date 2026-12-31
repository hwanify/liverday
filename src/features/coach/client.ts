import type { NodeId } from './guide';
import { CRISIS_REPLY, isCrisis } from './safety';

export type ChatMsg = {
  role: 'user' | 'assistant';
  text: string;
  at: string;
  crisis?: boolean;
  /** 고르는 대화의 갈래 (guide.ts) */
  node?: NodeId;
  /** 복사해서 쓰는 말 */
  quote?: string;
  /** AI 가 만든 답 */
  ai?: boolean;
};
/** 서버로 보내는 상태: 습관 이름과 숫자뿐 (메모·기분·날짜 같은 기록은 보내지 않음) */
export type CoachContext = {
  /** 참고 있는 습관 이름들 */
  habits: string[];
  /** 지금 홈에서 보고 있는 습관 */
  focus: string;
  /** 참은 날 합계 (옛 이름 garlic) */
  garlic: number;
  streak: number;
  /** 오늘이나 어제 '했어' */
  comfort: boolean;
};
/** 구독자인지 서버가 확인할 때 쓰는 것: 결제 앱의 익명 ID 또는 테스트 코드 */
export type Who = { rc?: string; pass?: string };

/** 서버 공개 주소만 (키 아님). 비어 있으면 AI 대화는 앱에 나타나지 않는다 */
const COACH_URL = (process.env.EXPO_PUBLIC_COACH_URL ?? '').replace(/\/+$/, '');
export const COACH_LIVE = COACH_URL.length > 0;
/** 하루 횟수 안내용. 진짜로 세는 건 서버 (server/coach/wrangler.toml 의 DAILY_LIMIT 와 같게) */
export const AI_PER_DAY = 30;

export type Why = 'limit' | 'not_pro' | 'slow' | 'net';
export type AskResult = { ok: true; text: string; crisis: boolean; left: number | null } | { ok: false; why: Why };

/** AI 로 보내는 대화: AI 대화를 켠 뒤에 나눈 말만, 최근 10개 */
export function toSend(log: ChatMsg[], agreedAt: string): { role: ChatMsg['role']; content: string }[] {
  return log
    .filter((m) => m.at >= agreedAt)
    .slice(-10)
    .map((m) => ({ role: m.role, content: m.quote ? `${m.text} “${m.quote}”` : m.text }));
}

export function whyOf(status: number, error?: string): Why {
  if (status === 402) return 'not_pro';
  if (status === 429) return error === 'daily_limit' ? 'limit' : 'slow';
  return 'net';
}

async function call(path: string, body: object): Promise<{ status: number; j: { reply?: string; crisis?: boolean; left?: number; error?: string } }> {
  const stop = new AbortController();
  const t = setTimeout(() => stop.abort(), 40_000);
  try {
    const r = await fetch(`${COACH_URL}${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: stop.signal });
    return { status: r.status, j: await r.json().catch(() => ({})) };
  } finally {
    clearTimeout(t);
  }
}

/** AI 에게 물어보기. 위기 신호는 서버까지 가지 않고 여기서 고정 안내 */
export async function askCoach(log: ChatMsg[], agreedAt: string, context: CoachContext, who: Who): Promise<AskResult> {
  const last = log[log.length - 1];
  if (last && isCrisis(last.text)) return { ok: true, text: CRISIS_REPLY, crisis: true, left: null };
  try {
    const { status, j } = await call('/', { messages: toSend(log, agreedAt), context, who });
    if (status !== 200 || !j.reply) return { ok: false, why: whyOf(status, j.error) };
    // 답 안에 상담 번호가 있으면 전화 버튼도 같이
    return { ok: true, text: j.reply, crisis: j.crisis === true || j.reply.includes('1577-0199'), left: j.left ?? null };
  } catch {
    return { ok: false, why: 'net' };
  }
}

/** 지금 쓸 수 있는지, 오늘 몇 번 남았는지 */
export async function checkWho(who: Who): Promise<{ ok: true; left: number } | { ok: false; why: Why }> {
  try {
    const { status, j } = await call('/check', { who });
    return status === 200 ? { ok: true, left: j.left ?? AI_PER_DAY } : { ok: false, why: whyOf(status, j.error) };
  } catch {
    return { ok: false, why: 'net' };
  }
}

/** 이상한 답 신고: 루파의 그 답과 이유만 보낸다 */
export async function reportReply(reply: string, reason: string, who: Who): Promise<boolean> {
  try {
    return (await call('/report', { reply, reason, who })).status === 200;
  } catch {
    return false;
  }
}
