/** 앱에서 온 요청을 믿지 않고 다듬는다. 잘못되면 null */
export type Turn = { role: 'user' | 'assistant'; content: string };
export type Ctx = { streak: number; totalRestDays: number; hangover: boolean; level: string };
export type CoachRequest = { messages: Turn[]; context: Ctx };

const MAX_TURNS = 10;
const MAX_CHARS = 500;
const LEVELS = ['지침', '회복 중', '보통', '쌩쌩', '반짝반짝'];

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
  const level = typeof c.level === 'string' && LEVELS.includes(c.level) ? c.level : '보통';
  return {
    messages,
    context: { streak: int(c.streak), totalRestDays: int(c.totalRestDays), hangover: c.hangover === true, level },
  };
}

export function contextNote(c: Ctx): string {
  return `지금 사용자 상태: 연속으로 쉰 날 ${c.streak}일, 지금까지 쉰 날 ${c.totalRestDays}일, 간 상태 '${c.level}'${c.hangover ? ', 오늘이나 어제 마신 기록이 있어 해장 모드' : ''}. 필요할 때만 자연스럽게 언급해.`;
}
