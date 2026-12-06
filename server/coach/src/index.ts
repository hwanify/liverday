import Anthropic from '@anthropic-ai/sdk';
import { CRISIS, CRISIS_REPLY, SOFT_FAIL, SYSTEM_PROMPT } from './prompt.ts';
import { contextNote, parseRequest } from './validate.ts';

export interface Env {
  /** wrangler secret put ANTHROPIC_API_KEY (코드·앱에는 절대 넣지 않는다) */
  ANTHROPIC_API_KEY: string;
  /** 쉼표로 구분한 허용 출처. 예: https://hwanify.github.io */
  ALLOWED_ORIGINS: string;
  /** 기본 claude-opus-5-5 */
  COACH_MODEL?: string;
  /** IP당 하루 최대 횟수 (KV가 있을 때만) */
  DAILY_LIMIT?: string;
  /** 1분 단위 연속 호출 제한 (wrangler.toml의 ratelimits) */
  COACH_BURST?: { limit: (o: { key: string }) => Promise<{ success: boolean }> };
  /** 하루 횟수 세기 (선택) */
  COACH_KV?: KVNamespace;
}

const json = (data: unknown, status: number, headers: HeadersInit) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...headers } });

function cors(req: Request, env: Env): Record<string, string> | null {
  const origin = req.headers.get('origin') ?? '';
  const allowed = env.ALLOWED_ORIGINS.split(',').map((s) => s.trim());
  if (!allowed.includes(origin)) return null;
  return {
    'access-control-allow-origin': origin,
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'content-type',
    'access-control-max-age': '86400',
    vary: 'origin',
  };
}

async function overDailyLimit(env: Env, ip: string): Promise<boolean> {
  if (!env.COACH_KV) return false;
  const limit = Number(env.DAILY_LIMIT ?? '30');
  const key = `d:${new Date().toISOString().slice(0, 10)}:${ip}`;
  const n = Number((await env.COACH_KV.get(key)) ?? '0');
  if (n >= limit) return true;
  await env.COACH_KV.put(key, String(n + 1), { expirationTtl: 60 * 60 * 26 });
  return false;
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const h = cors(req, env);
    if (!h) return new Response('forbidden', { status: 403 });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    if (req.method !== 'POST') return json({ error: 'method' }, 405, h);

    const ip = req.headers.get('cf-connecting-ip') ?? 'unknown';
    if (env.COACH_BURST && !(await env.COACH_BURST.limit({ key: ip })).success) {
      return json({ error: 'slow_down' }, 429, h);
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return json({ error: 'bad_json' }, 400, h);
    }
    const parsed = parseRequest(body);
    if (!parsed) return json({ error: 'bad_request' }, 400, h);

    // 위기 신호는 모델에 보내지 않고 고정 안내
    const last = parsed.messages[parsed.messages.length - 1].content;
    if (CRISIS.test(last)) return json({ reply: CRISIS_REPLY, crisis: true }, 200, h);

    if (await overDailyLimit(env, ip)) return json({ error: 'daily_limit' }, 429, h);

    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    try {
      const res = await client.beta.messages.create({
        model: env.COACH_MODEL || 'claude-opus-5-5',
        max_tokens: 4000,
        // 짧은 대화라 생각은 가볍게
        output_config: { effort: 'low' },
        // 안전 분류기가 거절하면 서버가 다른 모델로 이어서 답한다
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        // 고정 프롬프트는 맨 앞에 두고 캐시
        system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
        messages: [
          ...parsed.messages.map((m) => ({ role: m.role, content: m.content })),
          // 사람마다 다른 상태는 끝에 system 메시지로 (앞쪽 캐시를 안 깬다)
          { role: 'system' as const, content: contextNote(parsed.context) },
        ],
      });

      if (res.stop_reason === 'refusal') return json({ reply: SOFT_FAIL }, 200, h);
      const text = res.content
        .flatMap((b) => (b.type === 'text' ? [b.text] : []))
        .join('')
        .trim();
      return json({ reply: text || SOFT_FAIL }, 200, h);
    } catch (e) {
      if (e instanceof Anthropic.RateLimitError) return json({ error: 'busy' }, 503, h);
      if (e instanceof Anthropic.AuthenticationError) {
        console.error('coach: invalid API key');
        return json({ error: 'server_config' }, 500, h);
      }
      if (e instanceof Anthropic.APIError) {
        console.error('coach: api error', e.status, e.message);
        return json({ error: 'upstream' }, 502, h);
      }
      console.error('coach: unexpected', e);
      return json({ error: 'unexpected' }, 500, h);
    }
  },
};
