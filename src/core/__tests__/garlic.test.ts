/// <reference types="jest" />
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

import AsyncStorage from '@react-native-async-storage/async-storage';
import { pickBuddies } from '../buddy';
import { dayState, goldKeysUpTo, habitStats, isGold, monthLook, monthSays, nextGoldAfter, pendingGold, seasonOf } from '../garlic';
import { migrateV1, v1PerDay } from '../migrate';
import type { DayLog, Habit } from '../model';
import { fromBackup, KEY, loadData, normalize, toBackup, V1_KEY } from '../storage';

const habit = (p: Partial<Habit> = {}): Habit => ({
  id: 'smoking',
  kind: 'smoking',
  name: '담배',
  startDate: '2026-11-01',
  perDay: 4500,
  minutes: 0,
  buddy: 'lavender',
  archived: false,
  createdAt: '',
  ...p,
});
const kept: DayLog = { mark: 'kept', updatedAt: '' };
const slip: DayLog = { mark: 'slip', updatedAt: '' };

describe('habitStats', () => {
  it('지난 날은 기록이 없어도 참은 날, 오늘은 눌러야 센다', () => {
    const st = habitStats(habit(), {}, '2026-11-10');
    expect(st.garlic).toBe(9);
    expect(st.pending).toBe(true);
    expect(st.streak).toBe(9);
    expect(st.savedMoney).toBe(9 * 4500);
    const st2 = habitStats(habit(), { '2026-11-10': kept }, '2026-11-10');
    expect(st2.garlic).toBe(10);
    expect(st2.pending).toBe(false);
    expect(st2.streak).toBe(10);
  });
  it("'했어'는 그날 칸만 비우고 모은 마늘은 그대로", () => {
    const st = habitStats(habit(), { '2026-11-05': slip }, '2026-11-10');
    expect(st.garlic).toBe(8);
    expect(st.slips).toBe(1);
    expect(st.streak).toBe(4);
    expect(st.best).toBe(4);
    expect(st.comfort).toBe(false);
  });
  it('오늘이나 어제 했으면 위로 모드, 오늘 했으면 연속 0', () => {
    const t = habitStats(habit(), { '2026-11-10': slip }, '2026-11-10');
    expect(t.streak).toBe(0);
    expect(t.garlic).toBe(9);
    expect(t.comfort).toBe(true);
    expect(t.pending).toBe(false);
    const y = habitStats(habit(), { '2026-11-09': slip }, '2026-11-10');
    expect(y.comfort).toBe(true);
    expect(y.streak).toBe(0);
  });
  it('시작 전이면 아무것도 세지 않는다', () => {
    const st = habitStats(habit({ startDate: '2026-11-11' }), {}, '2026-11-10');
    expect(st).toMatchObject({ started: false, garlic: 0, pending: false, streak: 0 });
    const first = habitStats(habit({ startDate: '2026-11-10' }), {}, '2026-11-10');
    expect(first).toMatchObject({ started: true, garlic: 0, pending: true });
  });
  it('시간 습관은 아낀 시간을 센다', () => {
    const st = habitStats(habit({ perDay: 0, minutes: 60 }), {}, '2026-11-04');
    expect(st.savedMoney).toBe(0);
    expect(st.savedMinutes).toBe(180);
  });
});

describe('벽과 황금 마늘', () => {
  it('100알마다 새 벽(시즌)', () => {
    expect(seasonOf(0)).toEqual({ season: 1, filled: 0 });
    expect(seasonOf(1)).toEqual({ season: 1, filled: 1 });
    expect(seasonOf(100)).toEqual({ season: 1, filled: 100 });
    expect(seasonOf(101)).toEqual({ season: 2, filled: 1 });
    expect(seasonOf(250)).toEqual({ season: 3, filled: 50 });
  });
  it('황금 마늘 자리는 벽마다 같다', () => {
    for (const g of [1, 3, 7, 14, 30, 50, 100, 101, 103, 150, 200]) expect(isGold(g)).toBe(true);
    for (const g of [0, 2, 8, 99, 102, 104]) expect(isGold(g)).toBe(false);
    expect(nextGoldAfter(0)).toBe(1);
    expect(nextGoldAfter(1)).toBe(3);
    expect(nextGoldAfter(50)).toBe(100);
    expect(nextGoldAfter(100)).toBe(101);
  });
  it('밀린 축하는 가장 큰 것 하나만 보여 주고 같이 넘긴다', () => {
    expect(pendingGold('h', 8, ['h#1'])).toEqual({ keys: ['h#3', 'h#7'], top: 7 });
    expect(pendingGold('h', 0, [])).toEqual({ keys: [], top: null });
    expect(goldKeysUpTo('h', 101)).toEqual(['h#1', 'h#3', 'h#7', 'h#14', 'h#30', 'h#50', 'h#100', 'h#101']);
  });
  it('달력 칸 상태', () => {
    const h = habit();
    const logs = { '2026-11-03': slip, '2026-11-04': kept };
    expect(dayState(h, logs, '2026-10-31', '2026-11-10')).toBe('before');
    expect(dayState(h, logs, '2026-11-02', '2026-11-10')).toBe('auto');
    expect(dayState(h, logs, '2026-11-03', '2026-11-10')).toBe('slip');
    expect(dayState(h, logs, '2026-11-04', '2026-11-10')).toBe('kept');
    expect(dayState(h, logs, '2026-11-10', '2026-11-10')).toBe('today');
    expect(dayState(h, logs, '2026-11-11', '2026-11-10')).toBe('future');
  });
});

describe('옛 간쉬는날 기록 옮기기', () => {
  const v1 = {
    settings: { startDate: '2026-11-01', weeklyBottles: 3, costPerSession: 30000, updatedAt: '' },
    checkins: {
      '2026-11-05': { date: '2026-11-05', drink: 'moderate', updatedAt: 'x' },
      '2026-11-06': { date: '2026-11-06', drink: 'none', mood: 'good', memo: '산책함', updatedAt: 'y' },
      bad: { drink: 'none' },
    },
    urges: ['2026-11-07T10:00:00.000Z', 3],
    celebrated: ['2026-11-06#3'],
  };
  it('술 습관 하나로, 마신 날은 했어로', () => {
    const d = migrateV1(v1, 'now', '2026-11-10');
    expect(d.habits).toHaveLength(1);
    expect(d.habits[0]).toMatchObject({ id: 'alcohol', kind: 'alcohol', name: '술', startDate: '2026-11-01', perDay: 8600 });
    expect(d.logs.alcohol['2026-11-05']).toMatchObject({ mark: 'slip', level: 'moderate' });
    expect(d.logs.alcohol['2026-11-06']).toMatchObject({ mark: 'kept', mood: 'good', memo: '산책함' });
    expect(Object.keys(d.logs.alcohol)).toHaveLength(2);
    expect(d.active).toBe('alcohol');
    expect(d.seen.alcohol).toBe(8);
    expect(d.celebrated).toEqual(['alcohol#1', 'alcohol#3', 'alcohol#7']);
    expect(d.urges).toEqual(['2026-11-07T10:00:00.000Z']);
  });
  it('설정이 없으면 빈 데이터', () => {
    expect(migrateV1({ settings: null }).habits).toHaveLength(0);
    expect(v1PerDay(0, 30000)).toBe(0);
  });
  it('처음 열면 옛 기록을 옮겨서 새 키에 저장 (옛 키는 남김)', async () => {
    await AsyncStorage.clear();
    await AsyncStorage.setItem(V1_KEY, JSON.stringify(v1));
    const d = await loadData();
    expect(d.habits[0].id).toBe('alcohol');
    expect(await AsyncStorage.getItem(KEY)).not.toBeNull();
    expect(await AsyncStorage.getItem(V1_KEY)).not.toBeNull();
  });
});

describe('저장 형식 다듬기·백업', () => {
  it('이상한 값은 버리고 보고 있던 습관이 없으면 첫 습관', () => {
    const d = normalize({
      habits: [habit(), habit(), habit({ id: 'x', kind: 'nope' as never }), habit({ id: 'game', kind: 'game', name: '  ', perDay: 0 }), habit({ id: 'sugar', kind: 'sugar', name: '단 것', archived: true })],
      logs: { smoking: { '2026-11-02': slip, '2026-13-01': kept, '2026-11-03': { mark: 'x' } as never }, ghost: { '2026-11-02': kept } },
      active: 'sugar',
      seen: { smoking: 3, ghost: 1 },
      celebrated: ['smoking#1', 5 as never],
    });
    expect(d.habits.map((h) => h.id)).toEqual(['smoking', 'sugar']);
    expect(d.logs).toEqual({ smoking: { '2026-11-02': slip }, sugar: {} });
    expect(d.active).toBe('smoking');
    expect(d.seen).toEqual({ smoking: 3 });
    expect(d.celebrated).toEqual(['smoking#1']);
  });
  it('백업을 내보내고 다시 읽으면 같다. 옛 파일도 받는다', () => {
    const d = normalize({ habits: [habit()], logs: { smoking: { '2026-11-02': slip } }, active: 'smoking' });
    expect(fromBackup(toBackup(d))).toEqual(d);
    const old = JSON.stringify({ app: 'liverday', data: { settings: { startDate: '2026-11-01', weeklyBottles: 3, costPerSession: 30000 }, checkins: {} } });
    expect(fromBackup(old)?.habits[0].id).toBe('alcohol');
    expect(fromBackup('{"app":"other","data":{}}')).toBeNull();
    expect(fromBackup('not json')).toBeNull();
  });
});

describe('루파 친구 붙이기', () => {
  it('안 쓰는 친구부터, 다 쓰면 덜 쓴 친구부터 순서대로', () => {
    expect(pickBuddies([], 2)).toEqual(['mint', 'lavender']);
    expect(pickBuddies(['mint', 'gold'], 3)).toEqual(['lavender', 'pink', 'mint']);
    expect(pickBuddies(['mint', 'lavender', 'gold', 'pink', 'mint'], 2)).toEqual(['lavender', 'gold']);
  });
  it('친구가 없던 옛 기록은 만든 순서대로 붙이고, 있던 친구는 그대로', () => {
    const raw = [habit({ id: 'a' }), habit({ id: 'b', kind: 'game' }), habit({ id: 'c', kind: 'sugar', buddy: 'mint' })].map((h, i) => {
      if (i === 2) return h;
      const { buddy: _drop, ...rest } = h;
      return rest as never;
    });
    expect(normalize({ habits: raw }).habits.map((h) => h.buddy)).toEqual(['mint', 'lavender', 'mint']);
    expect(normalize({ habits: [habit({ buddy: 'nope' as never })] }).habits[0].buddy).toBe('mint');
  });
  it('메인이 초록으로 바뀐 뒤: 옛 기록은 분홍 ↔ 초록을 한 번만 바꾸고, 고른 뒤엔 다시 안 바꾼다', async () => {
    await AsyncStorage.clear();
    const old = { habits: [habit({ id: 'a', buddy: 'pink' }), habit({ id: 'b', kind: 'game' }), habit({ id: 'c', kind: 'sugar', buddy: 'mint' })] };
    await AsyncStorage.setItem(KEY, JSON.stringify(old));
    const first = await loadData();
    expect(first.habits.map((h) => h.buddy)).toEqual(['mint', 'lavender', 'pink']);
    expect((await loadData()).habits.map((h) => h.buddy)).toEqual(['mint', 'lavender', 'pink']);
  });
  it('새로 시작한 사람의 초록은 다음에 열어도 초록', async () => {
    await AsyncStorage.clear();
    expect((await loadData()).habits).toEqual([]);
    await AsyncStorage.setItem(KEY, JSON.stringify({ habits: [habit({ buddy: 'mint' })] }));
    expect((await loadData()).habits[0].buddy).toBe('mint');
  });
});

describe('한 달 돌아보기', () => {
  const h = { id: 'a', kind: 'alcohol', name: '술', perDay: 7000, minutes: 0, buddy: 'mint', startDate: '2026-10-17', archived: false, createdAt: '' } as Habit;
  const slip = (...ds: string[]): Record<string, DayLog> => Object.fromEntries(ds.map((d) => [d, { mark: 'slip', updatedAt: '' } as DayLog]));
  const today = '2026-12-31';

  it('시작한 달은 시작한 날부터 센다', () => {
    expect(monthLook(h, {}, '2026-10', today)).toEqual({ kept: 15, slips: 0, dow: null });
    expect(monthSays(monthLook(h, {}, '2026-10', today))).toBe('하루도 안 거르고 15일을 참았어요.');
  });

  it('한 날이 같은 요일에 둘 이상 몰리면 그 요일을 말한다', () => {
    // 11월 13일·20일은 금요일, 17일은 화요일
    const m = monthLook(h, slip('2026-11-13', '2026-11-20', '2026-11-17'), '2026-11', today);
    expect(m).toEqual({ kept: 27, slips: 3, dow: 5 });
    expect(monthSays(m)).toBe('27일을 참았어요. 했던 날은 금요일이 많았어요.');
  });

  it('요일이 비기거나 한 번뿐이면 요일은 말하지 않는다', () => {
    expect(monthSays(monthLook(h, slip('2026-11-13'), '2026-11', today))).toBe('29일을 참았어요.');
    expect(monthLook(h, slip('2026-11-13', '2026-11-20', '2026-11-17', '2026-11-24'), '2026-11', today).dow).toBeNull();
  });

  it('이번 달은 오늘 참았어를 누르기 전까지 어제까지만 센다', () => {
    expect(monthLook(h, {}, '2026-12', today).kept).toBe(30);
    expect(monthLook(h, { [today]: { mark: 'kept', updatedAt: '' } as DayLog }, '2026-12', today).kept).toBe(31);
  });

  it('참은 날이 없는 달은 아무 말도 하지 않는다', () => {
    const late = { ...h, startDate: '2026-11-30' };
    expect(monthSays(monthLook(late, slip('2026-11-30'), '2026-11', today))).toBeNull();
  });
});
