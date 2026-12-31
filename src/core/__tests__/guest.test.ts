import { isGold } from '../garlic';
import { guestLine, guestOn, GUESTS, metGuests } from '../guest';

const SEEDS = Array.from({ length: 300 }, (_, i) => `g${i}-${(i * 7919) % 1000}`);
const days = (seed: string, to = 100) => Array.from({ length: to }, (_, i) => guestOn(seed, i + 1));

describe('오늘의 손님', () => {
  it('선물 날엔 안 오고, 나머지 날엔 꼭 한 명', () => {
    for (const s of SEEDS.slice(0, 40)) days(s, 220).forEach((g, i) => expect(!!g).toBe(!isGold(i + 1)));
    expect(guestOn('a', 0)).toBeNull();
  });

  it('언제 어떤 순서로 물어봐도 같은 손님', () => {
    const a = days('same').map((g) => g?.id);
    expect(guestOn('same', 57)?.id).toBe(a[56]);
    // 처음부터 먼 날을 물어도 같다
    const far = guestOn('other', 88)?.id;
    expect(days('other')[87]?.id).toBe(far);
  });

  it('바로 앞 세 손님과는 겹치지 않는다', () => {
    for (const s of SEEDS) {
      const d = days(s, 260).filter((g) => g !== null);
      d.forEach((g, i) => i > 3 && expect(d.slice(i - 3, i).some((x) => x.id === g.id)).toBe(false));
    }
  });

  it('첫 손님은 자주 오는 친구, 습관마다 순서가 다르다', () => {
    for (const s of SEEDS) expect(guestOn(s, 2)?.rarity).toBe('common');
    expect(new Set(SEEDS.map((s) => days(s, 13).map((g) => g?.id).join())).size).toBeGreaterThan(285);
  });

  it('드문 손님은 드물게', () => {
    const all = SEEDS.flatMap((s) => days(s)).filter((g) => g !== null);
    const share = (r: string) => all.filter((g) => g.rarity === r).length / all.length;
    expect(share('epic')).toBeGreaterThan(0.02);
    expect(share('epic')).toBeLessThan(0.07);
    expect(share('rare')).toBeGreaterThan(0.1);
    expect(share('rare')).toBeLessThan(0.25);
  });

  it('새 얼굴이 60일 넘게까지 남아 있고, 100일이면 모두 만난다', () => {
    for (const s of SEEDS) {
      expect(metGuests(s, 14).length).toBeGreaterThanOrEqual(6);
      expect(metGuests(s, 30).length).toBeGreaterThanOrEqual(8);
      expect(metGuests(s, 58).length).toBeLessThan(GUESTS.length);
      expect(metGuests(s, 100).length).toBe(GUESTS.length);
    }
  });

  it('다녀간 손님은 참은 날이 늘 때만 늘고, 줄지 않는다', () => {
    let before = 0;
    for (let k = 0; k <= 130; k++) {
      const met = metGuests('book', k);
      const sum = met.reduce((n, m) => n + m.times, 0);
      expect(sum).toBe(Array.from({ length: k }, (_, i) => i + 1).filter((d) => !isGold(d)).length);
      expect(met.length).toBeGreaterThanOrEqual(before);
      before = met.length;
    }
  });

  it('손님마다 말이 다섯 가지, 만날 때마다 바뀐다', () => {
    expect(new Set(GUESTS.flatMap((g) => g.lines)).size).toBe(GUESTS.length * 5);
    for (const g of GUESTS) {
      expect(guestLine(g, 1)).toBe(g.lines[0]);
      expect(guestLine(g, 2)).toBe(g.lines[1]);
      expect(guestLine(g, 5)).toBe(g.lines[4]);
      expect(guestLine(g, 6)).toBe(g.lines[1]);
      expect(g.ga.startsWith(g.name)).toBe(true);
      // 나중에 손님 책에서 다시 봐도 맞는 말
      expect(g.lines.join()).not.toContain('오늘');
    }
  });
});
