import Anthropic from '@anthropic-ai/sdk';
import { checkMember, type MemberEnv } from './members.ts';
import { ask, koreanDay, type Report } from './meter.ts';
import { CRISIS, CRISIS_REPLY, SOFT_FAIL } from './prompt.ts';
import { DEFAULT_MODEL, talk } from './talk.ts';
import { parseReport, parseRequest, parseWho } from './validate.ts';

export { Meter } from './meter.ts';

export interface Env extends MemberEnv {
  /** wrangler secret put ANTHROPIC_API_KEY (코드·앱에는 절대 넣지 않는다) */
  ANTHROPIC_API_KEY: string;
  /** 쉼표로 구분한 허용 출처. 예: https://hwanify.github.io */
  ALLOWED_ORIGINS: string;
  COACH_MODEL?: string;
  /** 한 사람이 하루에 얘기할 수 있는 횟수 */
  DAILY_LIMIT?: string;
  /** 신고된 답을 볼 때 쓰는 키. 없으면 볼 수 없다 */
  ADMIN_KEY?: string;
  /** 1분 단위 연속 호출 제한 (wrangler.toml의 ratelimits) */
  COACH_BURST?: { limit: (o: { key: string }) => Promise<{ success: boolean }> };
}

const json = (data: unknown, status: number, headers: HeadersInit) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...headers } });

/** 웹은 허용한 주소에서 온 것만. 스토어 앱의 요청에는 origin 이 없다 (구독 확인이 따로 막는다) */
function cors(req: Request, env: Env): Record<string, string> | null {
  const origin = req.headers.get('origin');
  if (!origin) return {};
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

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const h = cors(req, env);
    if (!h) return new Response('forbidden', { status: 403 });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    const url = new URL(req.url);

    const ip = req.headers.get('cf-connecting-ip') ?? 'unknown';
    if (env.COACH_BURST && !(await env.COACH_BURST.limit({ key: ip })).success) {
      return json({ error: 'slow_down' }, 429, h);
    }

    // 신고된 답 보기 (운영자만)
    if (req.method === 'GET' && url.pathname === '/reports') {
      if (!env.ADMIN_KEY || env.ADMIN_KEY.length < 12 || url.searchParams.get('key') !== env.ADMIN_KEY) return new Response('not found', { status: 404 });
      const { list } = await ask<{ list: Report[] }>(env.METER, 'reports', { op: 'reports' });
      return json({ count: list.length, list: list.reverse() }, 200, { 'cache-control': 'no-store' });
    }
    if (req.method !== 'POST') return json({ error: 'method' }, 405, h);

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return json({ error: 'bad_json' }, 400, h);
    }
    const limit = Number(env.DAILY_LIMIT ?? '30');
    const now = Date.now();
    const day = koreanDay(now);
    const refuse = (why: 'not_pro' | 'verify_failed') => json({ error: why }, why === 'not_pro' ? 402 : 503, h);

    // 들어올 수 있는지, 오늘 몇 번 남았는지
    if (url.pathname === '/check') {
      const m = await checkMember(env, parseWho(body), now);
      if (!m.ok) return refuse(m.why);
      return json({ ok: true, limit, left: (await ask(env.METER, m.key, { op: 'left', day, limit })).left }, 200, h);
    }

    if (url.pathname === '/report') {
      const r = parseReport(body);
      if (!r) return json({ error: 'bad_request' }, 400, h);
      const m = await checkMember(env, parseWho(body), now);
      if (!m.ok) return refuse(m.why);
      await ask(env.METER, 'reports', { op: 'report', report: { at: new Date(now).toISOString(), ...r } });
      return json({ ok: true }, 200, h);
    }

    if (url.pathname !== '/') return json({ error: 'not_found' }, 404, h);
    const parsed = parseRequest(body);
    if (!parsed) return json({ error: 'bad_request' }, 400, h);

    // 위기 신호는 구독과 상관없이, 모델에 보내지 않고 고정 안내
    const last = parsed.messages[parsed.messages.length - 1].content;
    if (CRISIS.test(last)) return json({ reply: CRISIS_REPLY, crisis: true }, 200, h);

    const m = await checkMember(env, parseWho(body), now);
    if (!m.ok) return refuse(m.why);
    const took = await ask(env.METER, m.key, { op: 'take', day, limit });
    if (!took.ok) return json({ error: 'daily_limit', limit }, 429, h);
    /** 답을 못 줬으면 횟수를 돌려준다 */
    const giveBack = () => ask(env.METER, m.key, { op: 'back', day });

    try {
      const reply = await talk(new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, timeout: 30_000, maxRetries: 1 }), env.COACH_MODEL || DEFAULT_MODEL, parsed);
      if (!reply) {
        await giveBack();
        return json({ reply: SOFT_FAIL, left: (took.left ?? 0) + 1 }, 200, h);
      }
      return json({ reply, left: took.left }, 200, h);
    } catch (e) {
      await giveBack();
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
