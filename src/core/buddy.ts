/**
 * 우파 친구 4마리. 습관마다 한 마리가 붙어서 그 습관의 색과 그림이 된다.
 * 그림·색은 ui/buddy.ts, 여기는 저장되는 이름과 고르는 규칙만.
 */
export type BuddyId = 'pink' | 'lavender' | 'gold' | 'mint';

export const BUDDY_IDS: readonly BuddyId[] = ['pink', 'lavender', 'gold', 'mint'];

export function isBuddyId(x: unknown): x is BuddyId {
  return typeof x === 'string' && (BUDDY_IDS as readonly string[]).includes(x);
}

/**
 * 새 습관 n개에 붙일 친구. 지금 함께하는 습관들이 덜 쓰는 친구부터,
 * 같으면 분홍 → 보라 → 노랑 → 민트 순서.
 */
export function pickBuddies(taken: readonly BuddyId[], n: number): BuddyId[] {
  const used = new Map<BuddyId, number>(BUDDY_IDS.map((b) => [b, 0]));
  for (const b of taken) used.set(b, (used.get(b) ?? 0) + 1);
  const out: BuddyId[] = [];
  for (let i = 0; i < n; i++) {
    let best = BUDDY_IDS[0];
    for (const b of BUDDY_IDS) if ((used.get(b) ?? 0) < (used.get(best) ?? 0)) best = b;
    out.push(best);
    used.set(best, (used.get(best) ?? 0) + 1);
  }
  return out;
}
