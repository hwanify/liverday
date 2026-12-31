/**
 * 사람(구독자·테스트 코드)마다 하나씩 있는 작은 저장소 (Durable Object).
 * 담는 것은 숫자뿐: 오늘 몇 번 썼는지, 구독을 언제까지 믿어도 되는지. 대화는 담지 않는다.
 * 이름이 'reports' 인 하나는 신고된 답만 모은다.
 */
export type Report = { at: string; reason: string; reply: string };
type Op =
  | { op: 'pro?'; now: number }
  | { op: 'pro'; until: number }
  | { op: 'left'; day: string; limit: number }
  | { op: 'take'; day: string; limit: number }
  | { op: 'back'; day: string }
  | { op: 'report'; report: Report }
  | { op: 'reports' };

const MAX_REPORTS = 200;

interface Kv {
  get<T>(key: string): Promise<T | undefined>;
  put<T>(key: string, value: T): Promise<void>;
}

export class Meter {
  private kv: Kv;
  constructor(state: { storage: Kv }) {
    this.kv = state.storage;
  }

  async fetch(req: Request): Promise<Response> {
    return Response.json(await this.run((await req.json()) as Op));
  }

  private async used(day: string): Promise<number> {
    const d = await this.kv.get<{ day: string; n: number }>('day');
    return d && d.day === day ? d.n : 0;
  }

  async run(o: Op): Promise<unknown> {
    switch (o.op) {
      case 'pro?':
        return { ok: ((await this.kv.get<number>('proUntil')) ?? 0) > o.now };
      case 'pro':
        await this.kv.put('proUntil', o.until);
        return { ok: true };
      case 'left':
        return { ok: true, left: Math.max(0, o.limit - (await this.used(o.day))) };
      case 'take': {
        const n = await this.used(o.day);
        if (n >= o.limit) return { ok: false, left: 0 };
        await this.kv.put('day', { day: o.day, n: n + 1 });
        return { ok: true, left: o.limit - n - 1 };
      }
      case 'back': {
        const n = await this.used(o.day);
        if (n > 0) await this.kv.put('day', { day: o.day, n: n - 1 });
        return { ok: true };
      }
      case 'report': {
        const list = (await this.kv.get<Report[]>('list')) ?? [];
        await this.kv.put('list', [...list, o.report].slice(-MAX_REPORTS));
        return { ok: true };
      }
      case 'reports':
        return { ok: true, list: (await this.kv.get<Report[]>('list')) ?? [] };
    }
  }
}

/** 사람 하나의 저장소에 말 걸기 */
export type MeterNs = { idFromName(name: string): unknown; get(id: never): { fetch(req: Request): Promise<Response> } };

export async function ask<T = { ok: boolean; left?: number }>(ns: MeterNs, name: string, op: Op): Promise<T> {
  const stub = ns.get(ns.idFromName(name) as never);
  const r = await stub.fetch(new Request('https://meter/', { method: 'POST', body: JSON.stringify(op) }));
  return (await r.json()) as T;
}

/** 하루는 한국 시간 자정에 바뀐다 */
export const koreanDay = (now: number) => new Date(now + 9 * 3600_000).toISOString().slice(0, 10);
