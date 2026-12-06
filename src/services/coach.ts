/**
 * AI 코치 (2단계) 클라이언트.
 * 앱은 LLM API를 직접 부르지 않는다. 서버리스 함수(/coach)만 부르고,
 * API 키는 그 함수의 환경변수에만 둔다. 앱 번들에는 키가 들어가지 않는다.
 * 설계: docs/ARCHITECTURE.md
 */
export type CoachMessage = { role: 'user' | 'assistant'; content: string };

export type CoachRequest = {
  messages: CoachMessage[];
  /** 개인 식별 정보 없이 요약된 상태만 보낸다 */
  context: { streak: number; totalRestDays: number; hangover: boolean };
};

const ENDPOINT = process.env.EXPO_PUBLIC_COACH_URL ?? '';

export function isCoachConfigured(): boolean {
  return ENDPOINT.length > 0;
}

export async function askCoach(req: CoachRequest, proToken: string): Promise<string> {
  if (!ENDPOINT) throw new Error('coach endpoint not configured');
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${proToken}` },
    body: JSON.stringify(req),
  });
  if (!res.ok) throw new Error(`coach error ${res.status}`);
  const json = (await res.json()) as { reply: string };
  return json.reply;
}
