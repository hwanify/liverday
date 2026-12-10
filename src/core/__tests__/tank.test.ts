import { GOLD } from '../garlic';
import { GROW_KEYS } from '../growth';
import { nextTank, TANK, tankAt, tankItemOf } from '../tank';

describe('우파의 수조', () => {
  it('수조 선물 날은 판의 선물 칸·특별한 성장 날과 같다', () => {
    expect(TANK.map((t) => t.day)).toEqual([...GOLD]);
    expect(TANK.map((t) => t.day)).toEqual([...GROW_KEYS]);
    expect(new Set(TANK.map((t) => t.id)).size).toBe(TANK.length);
  });

  it('참은 날이 늘면 물건은 늘기만 한다 (줄지 않음)', () => {
    let prev = 0;
    for (let n = 0; n <= 250; n++) {
      const have = tankAt(n);
      expect(have.length).toBeGreaterThanOrEqual(prev);
      // 앞서 있던 물건은 그대로 남는다
      expect(tankAt(n + 1).slice(0, have.length)).toEqual(have);
      prev = have.length;
    }
  });

  it('0일엔 비어 있고, 1일에 첫 조약돌, 100일에 다 차고 그 뒤로도 그대로', () => {
    expect(tankAt(0)).toEqual([]);
    expect(tankAt(-3)).toEqual([]);
    expect(tankAt(1).map((t) => t.id)).toEqual(['pebble']);
    expect(tankAt(29).length).toBe(4);
    expect(tankAt(30).length).toBe(5);
    expect(tankAt(100).length).toBe(7);
    expect(tankAt(1000).length).toBe(7);
  });

  it('다음 선물까지 남은 날', () => {
    expect(nextTank(0)).toEqual({ item: TANK[0], left: 1 });
    expect(nextTank(22)?.item.id).toBe('fish');
    expect(nextTank(22)?.left).toBe(8);
    expect(nextTank(99)?.left).toBe(1);
    expect(nextTank(100)).toBeNull();
    expect(nextTank(150)).toBeNull();
  });

  it('칸 번호로 물건 찾기', () => {
    expect(tankItemOf(7)?.id).toBe('shell');
    expect(tankItemOf(8)).toBeUndefined();
  });

  it('말에 벌·죽음·겁주기가 없다', () => {
    for (const t of TANK) expect(`${t.head} ${t.line}`).not.toMatch(/죽|벌|실패|망|잃/);
  });
});
