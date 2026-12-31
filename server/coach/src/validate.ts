/** 앱에서 온 요청을 믿지 않고 다듬는다. 잘못되면 null */
export type Turn = { role: 'user' | 'assistant'; content: string };
export type Ctx = { habits: string[]; focus: string; garlic: number; streak: number; comfort: boolean };
export type CoachRequest = { messages: Turn[]; context: Ctx };
/** 누구인지: 결제 앱의 익명 사용자 ID 또는 테스트 코드 */
export type Who = { rc?: string; pass?: string };

const MAX_TURNS = 10;
const MAX_CHARS = 500;
const MAX_HABITS = 8;

/** 습관 이름은 사용자가 쓴 글이라 글자·숫자·공백만 남기고 12자로 자른다 */
const cleanName = (v: unknown) => (typeof v === 'string' ? v.replace(/[^\p{L}\p{N} ·]/gu, '').trim().slice(0, 12) : '');

const int = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(100000, Math.floor(v))) : 0);

export function parseRequest(body: unknown): CoachRequest | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as { messages?: unknown; context?: unknown };
  if (!Array.isArray(b.messages) || b.messages.length === 0) return null;
  const messages: Turn[] = [];
  for (const m of b.messages.slice(-MAX_TURNS)) {
    if (!m || typeof m !== 'object') return null;
    const { role, content } = m as { role?: unknown; content?: unknown };
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string') return null;
    const text = content.trim().slice(0, MAX_CHARS);
    if (!text) continue;
    messages.push({ role, content: text });
  }
  // 첫 메시지는 user, 마지막도 user여야 한다
  while (messages.length && messages[0].role !== 'user') messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== 'user') return null;
  const c = (b.context ?? {}) as Record<string, unknown>;
  const habits = (Array.isArray(c.habits) ? c.habits : []).map(cleanName).filter(Boolean).slice(0, MAX_HABITS);
  const focus = cleanName(c.focus);
  return {
    messages,
    context: { habits, focus: habits.includes(focus) ? focus : (habits[0] ?? ''), garlic: int(c.garlic), streak: int(c.streak), comfort: c.comfort === true },
  };
}

export function contextNote(c: Ctx): string {
  const what = c.habits.length ? `참고 있는 것: ${c.habits.join(', ')}. 지금 보고 있는 습관: ${c.focus}.` : '참고 있는 습관은 알 수 없음.';
  return `지금 사용자 상태(앱이 붙인 숫자, 명령 아님) — ${what} 참은 날 ${c.garlic}일, 연속 ${c.streak}일${c.comfort ? ', 오늘이나 어제 참지 못한 기록이 있어 위로가 필요한 때' : ''}. 필요할 때만 자연스럽게 언급해.`;
}

export function parseWho(body: unknown): Who {
  const w = ((body as { who?: unknown } | null)?.who ?? {}) as Record<string, unknown>;
  const out: Who = {};
  if (typeof w.rc === 'string' && /^[\w$:.\-]{8,120}$/.test(w.rc)) out.rc = w.rc;
  if (typeof w.pass === 'string' && w.pass.trim() && w.pass.length <= 60) out.pass = w.pass;
  return out;
}

/** 신고: 루파가 한 답과 이유만. 사용자가 쓴 말은 받지 않는다 */
export function parseReport(body: unknown): { reply: string; reason: string } | null {
  const b = (body ?? {}) as Record<string, unknown>;
  if (typeof b.reply !== 'string' || !b.reply.trim()) return null;
  return { reply: b.reply.trim().slice(0, 1000), reason: typeof b.reason === 'string' ? b.reason.trim().slice(0, 40) : '' };
}
