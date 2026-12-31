import { ask, type MeterNs } from './meter.ts';
import type { Who } from './validate.ts';

export type MemberEnv = {
  METER: MeterNs;
  /** RevenueCat 비밀 키 (sk_…). 없으면 구독 확인을 못 하니 구독으로는 못 들어온다 */
  REVENUECAT_SECRET_KEY?: string;
  /** 결제 전 테스트용 코드, 쉼표로 구분 (6글자 이상). 없으면 아무 코드도 안 받는다 */
  TEST_CODES?: string;
};
export type Member = { ok: true; key: string } | { ok: false; why: 'not_pro' | 'verify_failed' };

/** RevenueCat 의 Entitlement 이름 (앱의 adapter.native.ts 와 같아야 한다) */
const ENTITLEMENT = 'pro';
/** 한 번 확인한 구독은 10분 동안 다시 묻지 않는다 */
const TRUST_MS = 10 * 60_000;

const tidy = (s: string) => s.normalize('NFC').replace(/\s+/g, '').toLowerCase();

async function sha256(s: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** 응답 안의 pro 권한이 지금 살아 있는지. 끝나는 날이 없으면(평생) 살아 있음, 결제 유예 기간도 살아 있음 */
export function proUntil(body: unknown): number {
  const e = (body as { subscriber?: { entitlements?: Record<string, { expires_date?: string | null; grace_period_expires_date?: string | null } | undefined> } } | null)
    ?.subscriber?.entitlements?.[ENTITLEMENT];
  if (!e || !('expires_date' in e)) return 0;
  if (e.expires_date === null) return Infinity;
  const ends = [e.expires_date, e.grace_period_expires_date].map((d) => (d ? Date.parse(d) : NaN)).filter(Number.isFinite);
  return ends.length ? Math.max(...ends) : 0;
}

/** 앱이 '구독했어요'라고 하는 말은 믿지 않고, 여기서 직접 확인한다 */
export async function checkMember(env: MemberEnv, who: Who, now = Date.now()): Promise<Member> {
  if (who.pass) {
    const codes = (env.TEST_CODES ?? '').split(',').map(tidy).filter((x) => x.length >= 6);
    const mine = await sha256(tidy(who.pass));
    for (const x of codes) if ((await sha256(x)) === mine) return { ok: true, key: `pass:${mine}` };
  }
  if (who.rc && env.REVENUECAT_SECRET_KEY) {
    const key = `rc:${who.rc}`;
    if ((await ask(env.METER, key, { op: 'pro?', now })).ok) return { ok: true, key };
    let until: number;
    try {
      const r = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(who.rc)}`, {
        headers: { authorization: `Bearer ${env.REVENUECAT_SECRET_KEY}`, accept: 'application/json' },
      });
      if (!r.ok) {
        console.error('coach: revenuecat', r.status);
        return { ok: false, why: 'verify_failed' };
      }
      until = proUntil(await r.json());
    } catch (e) {
      console.error('coach: revenuecat unreachable', e);
      return { ok: false, why: 'verify_failed' };
    }
    if (until <= now) return { ok: false, why: 'not_pro' };
    await ask(env.METER, key, { op: 'pro', until: Math.min(until, now + TRUST_MS) });
    return { ok: true, key };
  }
  return { ok: false, why: 'not_pro' };
}
