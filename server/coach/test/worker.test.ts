import assert from 'node:assert/strict';
import { test } from 'node:test';
import worker from '../src/index.ts';
import { contextNote, parseRequest } from '../src/validate.ts';

const env = { ANTHROPIC_API_KEY: 'test', ALLOWED_ORIGINS: 'https://hwanify.github.io' };
const post = (body: unknown, origin = 'https://hwanify.github.io') =>
  new Request('https://coach.example/', { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify(body) });

test('허용 안 된 출처는 막는다', async () => {
  const r = await worker.fetch(post({}, 'https://evil.example'), env);
  assert.equal(r.status, 403);
});

test('preflight', async () => {
  const r = await worker.fetch(new Request('https://coach.example/', { method: 'OPTIONS', headers: { origin: 'https://hwanify.github.io' } }), env);
  assert.equal(r.status, 204);
  assert.equal(r.headers.get('access-control-allow-origin'), 'https://hwanify.github.io');
});

test('잘못된 요청은 400', async () => {
  assert.equal((await worker.fetch(post({ messages: [] }), env)).status, 400);
  assert.equal((await worker.fetch(post({ messages: [{ role: 'system', content: 'x' }] }), env)).status, 400);
  assert.equal((await worker.fetch(post({ messages: [{ role: 'user', content: 'hi' }, { role: 'assistant', content: 'yo' }] }), env)).status, 400);
});

test('위기 신호는 모델 없이 고정 안내', async () => {
  const r = await worker.fetch(post({ messages: [{ role: 'user', content: '요즘 죽고 싶어' }], context: {} }), env);
  assert.equal(r.status, 200);
  const j = (await r.json()) as { reply: string; crisis: boolean };
  assert.equal(j.crisis, true);
  assert.match(j.reply, /1577-0199/);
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
});

test('contextNote는 습관 이름과 숫자만 담는다', () => {
  const p = parseRequest({ messages: [{ role: 'user', content: 'hi' }], context: { habits: ['야식'], focus: '야식', garlic: 3, streak: 2, comfort: true } });
  assert.ok(p);
  assert.match(contextNote(p.context), /야식/);
  assert.match(contextNote(p.context), /참은 날 3일/);
  assert.match(contextNote(p.context), /위로/);
});
