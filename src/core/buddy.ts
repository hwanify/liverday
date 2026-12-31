/**
 * 루파 친구 4마리. 습관마다 한 마리가 붙어서 그 습관의 색과 그림이 된다.
 * 그림·색은 ui/buddy.ts, 여기는 저장되는 이름과 고르는 규칙만.
 */
export type BuddyId = 'pink' | 'lavender' | 'gold' | 'mint';

/** 순서 = 새 습관에 붙는 순서. 메인 캐릭터는 초록(민트) */
export const BUDDY_IDS: readonly BuddyId[] = ['mint', 'lavender', 'gold', 'pink'];
export const MAIN_BUDDY: BuddyId = 'mint';

export function isBuddyId(x: unknown): x is BuddyId {
  return typeof x === 'string' && (BUDDY_IDS as readonly string[]).includes(x);
}

/**
 * 새 습관 n개에 붙일 친구. 지금 함께하는 습관들이 덜 쓰는 친구부터,
 * 같으면 초록 → 보라 → 노랑 → 분홍 순서.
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

/**
 * 메인이 분홍에서 초록으로 바뀌었을 때 한 번만: 저절로 붙었던 분홍 ↔ 초록을 서로 바꾼다.
 * (예전 순서 분홍·보라·노랑·초록 → 지금 순서 초록·보라·노랑·분홍)
 */
export function mintFirst<H extends { buddy: BuddyId }>(habits: readonly H[]): H[] {
  return habits.map((h) => (h?.buddy === 'pink' ? { ...h, buddy: 'mint' } : h?.buddy === 'mint' ? { ...h, buddy: 'pink' } : h));
}
