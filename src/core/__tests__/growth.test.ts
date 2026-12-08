/// <reference types="jest" />
import { BUDDY_IDS } from '../buddy';
import { habitStats, keptDates } from '../garlic';
import { GROW_DAYS, GROW_KEYS, Growth, growthAt, growthNote, isGrowKey, KEY_PREVIEW, keyPreview, keySoon, nextGrowKey } from '../growth';
import type { DayLog, Habit } from '../model';

/** 자라면서 커지기만 하는 값 (꼬리 말림은 줄어드는 쪽이라 따로) */
const UP: (keyof Growth)[] = ['size', 'stretchY', 'gillLen', 'gillWidth', 'gillLift', 'gillSpread', 'gillExtra', 'gillExtra2', 'tail', 'pearlTip', 'pearlGill', 'pearlBody', 'glow'];

describe('growthAt', () => {
  it('매일 줄지 않고, 날마다 무언가는 조금씩 자란다', () => {
    for (const b of BUDDY_IDS) {
      for (let n = 1; n <= GROW_DAYS; n++) {
        const a = growthAt(n - 1, b);
        const g = growthAt(n, b);
        for (const k of UP) expect(g[k]).toBeGreaterThanOrEqual(a[k] as number);
        expect(g.tailCurl).toBeLessThanOrEqual(a.tailCurl);
        // 아기 때 연한 아가미 색은 걷히기만 한다
        expect(g.gillPale).toBeLessThanOrEqual(a.gillPale);
        // 아가미 길이와 몸 크기는 하루도 빠짐없이 자란다
        expect(g.gillLen).toBeGreaterThan(a.gillLen);
        expect(g.size).toBeGreaterThan(a.size);
      }
    }
  });

  it('특별한 날(1·3·7·14·30·50·100)은 앞뒤 평소 날보다 한 걸음 더 자란다', () => {
    const step = (n: number) => {
      const a = growthAt(n - 1, 'pink');
      const g = growthAt(n, 'pink');
      return UP.reduce((s, k) => s + Math.abs((g[k] as number) - (a[k] as number)), 0) + Math.abs(g.tailCurl - a.tailCurl) / 30 + Math.abs(g.gillPale - a.gillPale);
    };
    for (const k of GROW_KEYS) {
      if (k > 1) expect(step(k)).toBeGreaterThan(step(k - 1));
      if (k < GROW_DAYS) expect(step(k)).toBeGreaterThan(step(k + 1));
    }
  });

  it('특별한 날마다 약속한 것이 나타난다', () => {
    expect(growthAt(6, 'pink').pearlGill).toBe(0);
    expect(growthAt(7, 'pink').pearlGill).toBeGreaterThan(0);
    expect(growthAt(6, 'pink').pearlTip).toBe(0);
    expect(growthAt(7, 'pink').pearlTip).toBeGreaterThan(0.5);
    expect(growthAt(13, 'pink').tail).toBeLessThan(growthAt(14, 'pink').tail - 0.15);
    expect(growthAt(29, 'pink').gillExtra).toBe(0);
    expect(growthAt(30, 'pink').gillExtra).toBeGreaterThan(0);
    expect(growthAt(49, 'pink').pearlBody).toBe(0);
    expect(growthAt(50, 'pink').pearlBody).toBeGreaterThan(0);
    expect(growthAt(50, 'pink').gillExtra2).toBeGreaterThan(0);
  });

  it('값은 그림이 깨지지 않는 범위 안', () => {
    for (const b of BUDDY_IDS) {
      for (let n = 0; n <= GROW_DAYS; n++) {
        const g = growthAt(n, b);
        expect(g.size).toBeGreaterThanOrEqual(0.8);
        expect(g.size).toBeLessThanOrEqual(1);
        expect(g.gillLen).toBeGreaterThanOrEqual(0.55);
        expect(g.gillLen).toBeLessThan(1.45);
        expect(g.gillWidth).toBeLessThan(1.15);
        expect(Math.abs(g.gillLift)).toBeLessThan(30);
        expect(Math.abs(g.gillSpread)).toBeLessThan(30);
        for (const k of ['gillExtra', 'gillExtra2', 'tail', 'gillPale', 'pearlTip', 'pearlGill', 'pearlBody', 'glow'] as const) {
          expect(g[k]).toBeGreaterThanOrEqual(0);
          expect(g[k]).toBeLessThanOrEqual(1);
        }
        // 진주빛은 은은하게 (원래 색이 보이게)
        expect(g.pearlGill).toBeLessThan(0.25);
        expect(g.pearlBody).toBeLessThan(0.22);
      }
    }
  });

  it('100일이 넘으면 다 자란 모습 그대로, 0 아래나 소수도 안전', () => {
    expect(growthAt(150, 'mint')).toEqual(growthAt(100, 'mint'));
    expect(growthAt(-3, 'mint')).toEqual(growthAt(0, 'mint'));
    expect(growthAt(7.9, 'mint')).toEqual(growthAt(7, 'mint'));
    expect(growthAt(100, 'mint').day).toBe(100);
  });

  it('첫 30일에 아가미 길이 변화의 절반 넘게 (쓰기 시작하자마자 보이게)', () => {
    const at = (n: number) => growthAt(n, 'pink').gillLen;
    expect((at(30) - at(0)) / (at(100) - at(0))).toBeGreaterThan(0.5);
    expect(at(7) / at(0)).toBeGreaterThan(1.15);
  });

  it('1일과 100일은 한눈에 다르다', () => {
    const a = growthAt(1, 'pink');
    const z = growthAt(100, 'pink');
    expect(z.gillLen / a.gillLen).toBeGreaterThan(2);
    expect(z.size - a.size).toBeGreaterThan(0.15);
    expect(a.gillPale).toBeGreaterThan(0.6);
    expect(z.gillPale).toBe(0);
    expect(z.pearlTip).toBe(1);
    expect(z.gillLift - a.gillLift).toBeGreaterThan(8);
    expect(z.glow).toBeGreaterThan(0.2);
  });

  it('친구마다 다 자란 모습이 조금씩 다르다 (노랑은 원래 꼬리가 있어 그대로)', () => {
    const all = BUDDY_IDS.map((b) => growthAt(100, b));
    const sig = all.map((g) => [g.gillLen, g.gillWidth, g.gillLift, g.gillSpread].map((v) => v.toFixed(3)).join());
    expect(new Set(sig).size).toBe(BUDDY_IDS.length);
    expect(growthAt(100, 'gold').tail).toBe(0);
    // 첫날은 모두 같은 출발점
    const first = BUDDY_IDS.map((b) => growthAt(0, b).gillLen);
    expect(new Set(first).size).toBe(1);
  });
});

describe('growthNote · nextGrowKey', () => {
  it('날마다 한 줄이 있고, 탓하는 말이 없다', () => {
    for (const b of BUDDY_IDS) {
      for (let n = 0; n <= 120; n++) {
        const t = growthNote(n, b);
        expect(t.length).toBeGreaterThan(4);
        expect(t).not.toMatch(/실패|망|벌|죽|잃|줄었/);
      }
    }
    expect(growthNote(14, 'gold')).not.toMatch(/꼬리/);
    expect(growthNote(20, 'gold')).not.toMatch(/꼬리/);
  });

  it('다음 특별한 날', () => {
    expect(nextGrowKey(0)).toBe(1);
    expect(nextGrowKey(1)).toBe(3);
    expect(nextGrowKey(29)).toBe(30);
    expect(nextGrowKey(99)).toBe(100);
    expect(nextGrowKey(100)).toBeNull();
    for (const k of GROW_KEYS) {
      expect(isGrowKey(k)).toBe(true);
      expect(KEY_PREVIEW[k]).toBeTruthy();
    }
    expect(isGrowKey(2)).toBe(false);
  });

  it('노랑 우파는 14일째에 꼬리 대신 몸이 바뀐다고 말한다', () => {
    expect(keyPreview(14, 'gold')).not.toMatch(/꼬리/);
    expect(keySoon(14, 'gold')).not.toMatch(/꼬리/);
    expect(keyPreview(14, 'pink')).toMatch(/꼬리/);
    for (const k of GROW_KEYS) expect(keySoon(k, 'mint')).toMatch(/^오늘 참으면/);
  });
});

describe('했어가 있어도 성장은 되돌아가지 않는다', () => {
  const habit: Habit = {
    id: 'smoking',
    kind: 'smoking',
    name: '담배',
    startDate: '2026-11-01',
    perDay: 0,
    minutes: 0,
    buddy: 'pink',
    archived: false,
    createdAt: '',
  };
  const slip: DayLog = { mark: 'slip', updatedAt: '' };
  const kept: DayLog = { mark: 'kept', updatedAt: '' };

  it('오늘 했어를 눌러도 어제까지 자란 모습 그대로, 다음 날 이어서 자람', () => {
    const before = habitStats(habit, {}, '2026-11-20');
    const after = habitStats(habit, { '2026-11-20': slip }, '2026-11-20');
    expect(after.garlic).toBe(before.garlic);
    expect(growthAt(after.garlic, 'pink')).toEqual(growthAt(before.garlic, 'pink'));
    const next = habitStats(habit, { '2026-11-20': slip, '2026-11-21': kept }, '2026-11-21');
    expect(next.garlic).toBe(after.garlic + 1);
    expect(growthAt(next.garlic, 'pink').gillLen).toBeGreaterThan(growthAt(after.garlic, 'pink').gillLen);
  });

  it('k일째가 된 날짜 (했어인 날은 건너뜀, 오늘은 눌러야)', () => {
    const logs = { '2026-11-02': slip, '2026-11-05': kept };
    const dates = keptDates(habit, logs, '2026-11-05');
    expect(dates).toEqual(['2026-11-01', '2026-11-03', '2026-11-04', '2026-11-05']);
    expect(dates.length).toBe(habitStats(habit, logs, '2026-11-05').garlic);
    expect(keptDates(habit, {}, '2026-11-05')).toEqual(['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-04']);
    expect(keptDates(habit, {}, '2026-10-20')).toEqual([]);
  });
});
