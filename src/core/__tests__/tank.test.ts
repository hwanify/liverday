import { GOLD, waitingGifts } from '../garlic';
import { giftsOf, nextGift, seedOf, THINGS, tankAt, tankItemOf, tankSays } from '../tank';

const SEEDS = Array.from({ length: 300 }, (_, i) => `h${i}-${(i * 7919) % 1000}`);

describe('루파의 수조 · 깜짝 선물', () => {
  it('선물 날마다 하나씩, 7개가 겹치지 않는다', () => {
    for (const seed of SEEDS.slice(0, 50)) {
      const g = giftsOf(seed);
      expect(g.map((t) => t.day)).toEqual([...GOLD]);
      expect(new Set(g.map((t) => t.id)).size).toBe(GOLD.length);
    }
  });

  it('같은 습관이면 언제 봐도 같은 선물 (저장 안 해도)', () => {
    expect(giftsOf('abc').map((t) => t.id)).toEqual(giftsOf('abc').map((t) => t.id));
  });

  it('습관마다 다르게 뽑힌다', () => {
    const kinds = new Set(SEEDS.map((s) => giftsOf(s).map((t) => t.id).join(',')));
    expect(kinds.size).toBeGreaterThan(200);
  });

  it('첫날은 보통, 100일째는 늘 아주 희귀', () => {
    for (const s of SEEDS) {
      expect(tankItemOf(s, 1)?.rarity).toBe('common');
      expect(tankItemOf(s, 100)?.rarity).toBe('epic');
    }
  });

  it('바닥 물건은 자리가 겹치지 않고, 아주 희귀가 앞자리로', () => {
    for (const s of SEEDS) {
      const floor = giftsOf(s).filter((t) => t.kind === 'floor');
      expect(new Set(floor.map((t) => t.slot)).size).toBe(floor.length);
      for (const t of giftsOf(s)) expect(t.slot >= 0).toBe(t.kind === 'floor');
      for (const t of floor) if (t.rarity === 'epic') expect([6, 4, 3]).toContain(t.slot);
      if (floor.some((t) => t.rarity === 'epic')) expect(floor.find((t) => t.slot === 6)?.rarity).toBe('epic');
    }
  });

  it('쓰는 선물은 머리·눈·목에 하나씩만', () => {
    for (const s of SEEDS) {
      const spots = giftsOf(s).filter((t) => t.kind === 'wear').map((t) => t.wear);
      expect(new Set(spots).size).toBe(spots.length);
    }
  });

  it('모든 선물이 한 번씩은 나온다', () => {
    const seen = new Set(SEEDS.flatMap((s) => giftsOf(s).map((t) => t.id)));
    expect(seen.size).toBe(THINGS.length);
  });

  it('참은 날이 늘면 물건은 늘기만 한다 (줄지 않음)', () => {
    const seed = 'grow';
    let prev = 0;
    for (let n = 0; n <= 250; n++) {
      const have = tankAt(seed, n);
      expect(have.length).toBeGreaterThanOrEqual(prev);
      expect(tankAt(seed, n + 1).slice(0, have.length)).toEqual(have);
      prev = have.length;
    }
    expect(tankAt(seed, 0)).toEqual([]);
    expect(tankAt(seed, -3)).toEqual([]);
    expect(tankAt(seed, 29).length).toBe(4);
    expect(tankAt(seed, 100).length).toBe(7);
    expect(tankAt(seed, 1000).length).toBe(7);
  });

  it('다음 선물까지 남은 날 (무엇인지는 비밀)', () => {
    expect(nextGift(0)).toEqual({ day: 1, left: 1 });
    expect(nextGift(22)).toEqual({ day: 30, left: 8 });
    expect(nextGift(99)?.left).toBe(1);
    expect(nextGift(100)).toBeNull();
    expect(nextGift(150)).toBeNull();
  });

  it('선물 날이 아니면 선물 없음', () => {
    expect(tankItemOf('x', 8)).toBeUndefined();
    expect(tankItemOf('x', 7)?.day).toBe(7);
  });

  it('말에 벌·죽음·겁주기가 없다', () => {
    for (const t of THINGS) expect(`${t.head} ${t.line}`).not.toMatch(/죽|벌|실패|망|잃/);
  });

  it('안 연 선물: 지나친 선물 날도 남아 있고, 오래된 것부터', () => {
    expect(waitingGifts('a', 8, ['a#1', 'a#3'])).toEqual([7]);
    expect(waitingGifts('a', 7, [])).toEqual([1, 3, 7]);
    expect(waitingGifts('a', 6, ['a#1', 'a#3'])).toEqual([]);
    // 다른 습관이 연 건 상관없다. 두 번째 100일엔 새 선물이 없다
    expect(waitingGifts('a', 1, ['b#1'])).toEqual([1]);
    expect(waitingGifts('a', 107, [1, 3, 7, 14, 30, 50, 100].map((n) => `a#${n}`))).toEqual([]);
  });

  it('씨앗이 없는 옛 습관은 id 로 (받은 선물이 안 바뀐다)', () => {
    expect(seedOf({ id: 'alcohol' })).toBe('alcohol');
    expect(seedOf({ id: 'alcohol', seed: 'k3x' })).toBe('k3x');
  });
});

describe('수조 설명 (화면 읽기용)', () => {
  it('선물이 없으면 이름만, 있으면 연 선물까지만 순서대로', () => {
    expect(tankSays('초록 루파', 's77', 0)).toBe('초록 루파의 수조');
    const names = tankAt('s77', 14).map((t) => t.name);
    expect(names.length).toBe(4);
    expect(tankSays('초록 루파', 's77', 14)).toBe(`초록 루파의 수조. ${names.join(', ')}`);
    // 아직 안 온 선물은 말하지 않는다
    expect(tankSays('초록 루파', 's77', 14)).not.toContain(giftsOf('s77')[6].name);
  });
});
