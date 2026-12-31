import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import worker from '../src/index.ts';
import { proUntil } from '../src/members.ts';
import { koreanDay, Meter, type MeterNs } from '../src/meter.ts';
import { contextNote, parseRequest, parseWho } from '../src/validate.ts';

const WEB = 'https://hwanify.github.io';
const DAY = 86400_000;

/** 진짜 Meter 를 메모리에 띄운다 */
function meters(): MeterNs {
  const all = new Map<string, Meter>();
  return {
    idFromName: (n) => n,
    get: (id) => {
      const name = id as unknown as string;
      if (!all.has(name)) {
        const m = new Map<string, unknown>();
        all.set(name, new Meter({ storage: { get: async <T>(k: string) => structuredClone(m.get(k)) as T | undefined, put: async (k, v) => void m.set(k, structuredClone(v)) } }));
      }
      return all.get(name)!;
    },
  };
}
const env = (p = {}) => ({ ANTHROPIC_API_KEY: 'test', ALLOWED_ORIGINS: WEB, METER: meters(), TEST_CODES: '초록루파 2027,abc', REVENUECAT_SECRET_KEY: 'sk_test', DAILY_LIMIT: '2', ...p });
const post = (body: unknown, path = '/', origin: string | null = WEB) =>
  new Request(`https://coach.example${path}`, { method: 'POST', headers: { ...(origin ? { origin } : null), 'content-type': 'application/json' }, body: JSON.stringify(body) });
const hi = [{ role: 'user', content: '오늘 회식이야' }];
const PASS = { pass: ' 초록루파2027 ' };
const RC = { rc: '$RCAnonymousID:abcdef0123456789' };

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});
/** 밖으로 나가는 요청을 가로챈다 */
function outside(o: { expires?: string | null; rcStatus?: number; ai?: () => Response }) {
  const calls: { url: string; body?: Record<string, unknown>; auth: string | null }[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = input instanceof Request ? input.url : String(input);
    calls.push({ url, body: typeof init?.body === 'string' ? JSON.parse(init.body) : undefined, auth: new Headers(init?.headers).get('authorization') });
    if (url.startsWith('https://api.revenuecat.com/')) {
      const entitlements = o.expires === undefined ? {} : { pro: { expires_date: o.expires, grace_period_expires_date: null } };
      return Response.json({ subscriber: { entitlements } }, { status: o.rcStatus ?? 200 });
    }
    if (url.startsWith('https://api.anthropic.com/')) {
      return (
        o.ai?.() ??
        Response.json({ id: 'm', type: 'message', role: 'assistant', model: 'x', stop_reason: 'end_turn', usage: {}, content: [{ type: 'thinking', thinking: '', signature: 's' }, { type: 'text', text: '콜라부터 한 잔 시키자.' }] })
      );
    }
    throw new Error(`막힌 주소 ${url}`);
  }) as typeof fetch;
  return calls;
}
const read = async (r: Response) => ({ status: r.status, ...((await r.json()) as { reply?: string; left?: number; error?: string; crisis?: boolean; ok?: boolean; limit?: number }) });

test('허용 안 된 웹 주소는 막고, 허용한 주소는 preflight 를 받는다', async () => {
  assert.equal((await worker.fetch(post({}, '/', 'https://evil.example'), env())).status, 403);
  const r = await worker.fetch(new Request('https://coach.example/', { method: 'OPTIONS', headers: { origin: WEB } }), env());
  assert.equal(r.status, 204);
  assert.equal(r.headers.get('access-control-allow-origin'), WEB);
});

test('잘못된 요청은 400', async () => {
  const bad = [{ messages: [] }, { messages: [{ role: 'system', content: 'x' }] }, { messages: [...hi, { role: 'assistant', content: 'yo' }] }];
  for (const b of bad) assert.equal((await worker.fetch(post({ ...b, who: PASS }), env())).status, 400);
});

test('구독도 코드도 없으면 AI 를 부르지 않는다', async () => {
  const calls = outside({});
  const e = env();
  for (const who of [undefined, {}, { pass: '틀린코드예요' }, { pass: 'abc' }, RC, { rc: '../x' }]) {
    const r = await read(await worker.fetch(post({ messages: hi, who }), e));
    assert.deepEqual([r.status, r.error], [402, 'not_pro']);
  }
  assert.equal(calls.filter((c) => c.url.includes('anthropic')).length, 0);
  // 비밀값이 하나도 없으면 아무도 못 들어온다
  assert.equal((await worker.fetch(post({ messages: hi, who: { ...PASS, ...RC } }), env({ TEST_CODES: undefined, REVENUECAT_SECRET_KEY: undefined }))).status, 402);
});

test('구독자(스토어 앱, origin 없음)는 RevenueCat 확인 뒤 답을 받고, 10분 안엔 다시 묻지 않는다', async () => {
  const calls = outside({ expires: new Date(Date.now() + DAY).toISOString() });
  const e = env();
  const r1 = await read(await worker.fetch(post({ messages: hi, who: RC, context: { habits: ['술'], focus: '술', garlic: 3 } }, '/', null), e));
  assert.deepEqual([r1.status, r1.reply, r1.left], [200, '콜라부터 한 잔 시키자.', 1]);
  const r2 = await read(await worker.fetch(post({ messages: hi, who: RC }, '/', null), e));
  assert.equal(r2.left, 0);
  const rc = calls.filter((c) => c.url.includes('revenuecat'));
  assert.equal(rc.length, 1);
  assert.equal(rc[0].auth, 'Bearer sk_test');
  assert.ok(rc[0].url.endsWith(encodeURIComponent(RC.rc)));
  // 사람을 알 수 있는 값은 AI 쪽으로 가지 않는다
  const ai = calls.find((c) => c.url.includes('anthropic'))!;
  assert.ok(!JSON.stringify(ai.body).includes('RCAnonymousID'));
  assert.equal(ai.body?.fallbacks, undefined);
});

test('끝난 구독은 막고, 확인을 못 하면 503', async () => {
  outside({ expires: new Date(Date.now() - DAY).toISOString() });
  assert.equal((await worker.fetch(post({ messages: hi, who: RC }), env())).status, 402);
  outside({ rcStatus: 500 });
  const r = await read(await worker.fetch(post({ messages: hi, who: RC }), env()));
  assert.deepEqual([r.status, r.error], [503, 'verify_failed']);
});

test('하루 횟수를 넘으면 429, 다른 사람은 그대로', async () => {
  outside({ expires: null });
  const e = env();
  const say = async (who: unknown) => read(await worker.fetch(post({ messages: hi, who }), e));
  assert.deepEqual([(await say(PASS)).left, (await say(PASS)).left], [1, 0]);
  const over = await say(PASS);
  assert.deepEqual([over.status, over.error, over.limit], [429, 'daily_limit', 2]);
  assert.equal((await say(RC)).status, 200);
});

test('답을 못 주면 횟수를 돌려준다', async () => {
  outside({ ai: () => Response.json({ type: 'error', error: { type: 'authentication_error', message: 'x' } }, { status: 401 }) });
  const e = env();
  assert.equal((await worker.fetch(post({ messages: hi, who: PASS }), e)).status, 500);
  assert.equal((await read(await worker.fetch(post({ who: PASS }, '/check'), e))).left, 2);
  outside({ ai: () => Response.json({ id: 'm', type: 'message', role: 'assistant', stop_reason: 'refusal', usage: {}, content: [] }) });
  const r = await read(await worker.fetch(post({ messages: hi, who: PASS }), e));
  assert.deepEqual([r.status, r.left], [200, 2]);
});

test('위기 신호는 구독과 상관없이 모델 없이 고정 안내', async () => {
  const calls = outside({});
  const r = await read(await worker.fetch(post({ messages: [{ role: 'user', content: '요즘 죽고 싶어' }] }), env()));
  assert.equal(r.crisis, true);
  assert.match(r.reply!, /1577-0199/);
  assert.equal(calls.length, 0);
});

test('신고는 루파의 답만 남고, 운영자 키가 있어야 보인다', async () => {
  outside({});
  const e = env({ ADMIN_KEY: 'admin-key-1234' });
  assert.equal((await worker.fetch(post({ who: {}, reply: 'x' }, '/report'), e)).status, 402);
  assert.equal((await worker.fetch(post({ who: PASS, reply: '이상한 답', reason: '기분 나빠요', mine: '내 말' }, '/report'), e)).status, 200);
  const see = (key: string, x = e) => worker.fetch(new Request(`https://coach.example/reports?key=${key}`), x);
  assert.equal((await see('wrong')).status, 404);
  assert.equal((await see('', env())).status, 404);
  const { list } = (await (await see('admin-key-1234')).json()) as { list: Record<string, string>[] };
  assert.deepEqual([list.length, Object.keys(list[0]).sort(), list[0].reply], [1, ['at', 'reason', 'reply'], '이상한 답']);
});

test('구독 끝나는 날 읽기', () => {
  const at = (pro: unknown) => proUntil({ subscriber: { entitlements: { pro } } });
  assert.equal(at({ expires_date: null }), Infinity);
  assert.equal(at({ expires_date: '2026-01-01T00:00:00Z', grace_period_expires_date: '2026-01-05T00:00:00Z' }), Date.parse('2026-01-05T00:00:00Z'));
  for (const x of [undefined, {}, { expires_date: '이상함' }]) assert.equal(at(x), 0);
  assert.equal(proUntil(null), 0);
});

test('하루는 한국 자정에 바뀐다', () => {
  assert.equal(koreanDay(Date.parse('2026-12-31T14:59:00Z')), '2026-12-31');
  assert.equal(koreanDay(Date.parse('2026-12-31T15:00:00Z')), '2027-01-01');
});

test('parseRequest는 길이·개수·상태를 다듬는다', () => {
  const long = 'a'.repeat(900);
  const p = parseRequest({
    messages: [{ role: 'assistant', content: '먼저 말함' }, ...Array.from({ length: 14 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: long })), { role: 'user', content: '마지막' }],
    context: { habits: ['술', '<b>담배</b>', 5, '아주아주아주아주긴이름입니다요'], focus: '<script>', garlic: 12.7, streak: -5, comfort: 'yes' },
  });
  assert.ok(p);
  assert.ok(p.messages.length <= 10);
  assert.equal(p.messages[0].role, 'user');
  assert.ok(p.messages.every((m) => m.content.length <= 500));
  assert.deepEqual(p.context, { habits: ['술', 'b담배b', '아주아주아주아주긴이름입'], focus: '술', garlic: 12, streak: 0, comfort: false });
  assert.deepEqual(parseWho({ who: { rc: 'a b', pass: 'x'.repeat(61) } }), {});
});

test('contextNote는 습관 이름과 숫자만 담는다', () => {
  const p = parseRequest({ messages: [{ role: 'user', content: 'hi' }], context: { habits: ['야식'], focus: '야식', garlic: 3, streak: 2, comfort: true } });
  assert.ok(p);
  assert.match(contextNote(p.context), /야식/);
  assert.match(contextNote(p.context), /참은 날 3일/);
  assert.match(contextNote(p.context), /위로/);
});
