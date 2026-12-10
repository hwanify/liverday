import { GOLD } from '../garlic';
import { giftsOf, nextGift, THINGS, tankAt, tankItemOf } from '../tank';

const SEEDS = Array.from({ length: 300 }, (_, i) => `h${i}-${(i * 7919) % 1000}`);

describe('우파의 수조 · 깜짝 선물', () => {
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
      for (const t of floor) if (t.rarity === 'epic') expect([6, 4, 1]).toContain(t.slot);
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
});
