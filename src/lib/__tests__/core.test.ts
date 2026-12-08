/// <reference types="jest" />
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

import { addDays, diffDays, isValidKey } from '../date';
import { pendingMilestones } from '../milestones';
import { drinkByWeekday, monthReport } from '../report';
import { collectStamps, isSpecial } from '../stamps';
import { computeStats, moneyPerDay, streakByDate } from '../stats';
import { fromBackup, normalize, toBackup } from '../storage';
import type { CheckIn, DrinkLevel, Settings } from '../types';

const settings: Settings = { startDate: '2026-11-01', weeklyBottles: 3, costPerSession: 30000, updatedAt: '' };
const ci = (date: string, drink: DrinkLevel): CheckIn => ({ date, drink, updatedAt: '' });
const log = (...xs: CheckIn[]) => Object.fromEntries(xs.map((c) => [c.date, c]));

describe('date', () => {
  it('월·해 경계를 넘어 더하고 뺀다', () => {
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(diffDays('2026-11-01', '2026-12-06')).toBe(35);
  });
  it('날짜 키 검사', () => {
    expect(isValidKey('2026-12-06')).toBe(true);
    expect(isValidKey('2026-13-01')).toBe(false);
    expect(isValidKey('hello')).toBe(false);
  });
});

describe('computeStats', () => {
  it('기록 없는 날은 쉰 날, 마신 날만 연속을 끊는다', () => {
    const st = computeStats(settings, log(ci('2026-11-05', 'moderate'), ci('2026-11-06', 'none')), '2026-11-10');
    expect(st.totalRestDays).toBe(9);
    expect(st.drinkDays).toBe(1);
    expect(st.streak).toBe(5);
    expect(st.bestStreak).toBe(5);
  });
  it('어제 마셨으면 해장 모드, 연속 0', () => {
    const st = computeStats(settings, log(ci('2026-11-09', 'heavy')), '2026-11-10');
    expect(st.hangover).toBe(true);
    expect(st.streak).toBe(1);
    const st2 = computeStats(settings, log(ci('2026-11-10', 'heavy')), '2026-11-10');
    expect(st2.streak).toBe(0);
    expect(st2.hangover).toBe(true);
  });
  it('아낀 돈 = 쉰 날 × 하루 몫 (100원 단위)', () => {
    const st = computeStats(settings, {}, '2026-11-07');
    expect(st.totalRestDays).toBe(7);
    expect(moneyPerDay(settings)).toBeCloseTo((30000 * 2) / 7);
    expect(st.savedMoney).toBe(60000);
  });
  it('주 0병이면 아낀 돈 0, 음수 없음', () => {
    const st = computeStats({ ...settings, weeklyBottles: 0 }, {}, '2026-11-07');
    expect(st.savedMoney).toBe(0);
  });
  it('streakByDate는 날짜마다 그날까지 연속', () => {
    const m = streakByDate(settings, log(ci('2026-11-03', 'moderate')), '2026-11-05');
    expect(m['2026-11-02']).toBe(2);
    expect(m['2026-11-03']).toBe(0);
    expect(m['2026-11-05']).toBe(2);
  });
});

describe('milestones', () => {
  it('닿은 마일스톤만, 이미 축하한 건 빼고', () => {
    const st = computeStats(settings, {}, '2026-11-07');
    const p = pendingMilestones(st, []);
    expect(p.top).toBe(7);
    expect(p.keys).toHaveLength(2);
    expect(pendingMilestones(st, p.keys).top).toBeFalsy();
  });
  it('다시 시작하면 새 연속으로 또 축하', () => {
    const before = computeStats(settings, {}, '2026-11-07');
    const done = pendingMilestones(before, []).keys;
    const after = computeStats(settings, log(ci('2026-11-08', 'moderate')), '2026-11-11');
    expect(pendingMilestones(after, done).top).toBe(3);
  });
});

describe('stamps', () => {
  it("'안 마심'으로 기록한 날만 도장, 7번째마다 특별", () => {
    const c = log(ci('2026-11-02', 'none'), ci('2026-11-03', 'moderate'), ci('2026-11-04', 'none'), ci('2026-10-30', 'none'));
    const s = collectStamps(settings, c, '2026-11-10');
    expect(s.map((x) => x.date)).toEqual(['2026-11-02', '2026-11-04']);
    expect(s.map((x) => x.no)).toEqual([1, 2]);
    expect(isSpecial(7)).toBe(true);
    expect(isSpecial(8)).toBe(false);
  });
});

describe('report', () => {
  it('한 달 요약과 주별 막대', () => {
    const r = monthReport(settings, log(ci('2026-11-06', 'heavy'), ci('2026-11-13', 'moderate')), [], 2026, 11, '2026-12-06');
    expect(r.counted).toBe(30);
    expect(r.drink).toBe(2);
    expect(r.heavy).toBe(1);
    expect(r.rest).toBe(28);
    expect(r.weeks.reduce((a, w) => a + w.total, 0)).toBe(30);
    expect(r.weeks[0].total).toBe(1); // 11월 1일은 일요일
    expect(r.days[r.days.length - 1].saved).toBe(r.money);
  });
  it('시작 전 달은 비어 있다', () => {
    const r = monthReport(settings, {}, [], 2026, 10, '2026-12-06');
    expect(r.counted).toBe(0);
    expect(r.money).toBe(0);
  });
  it('요일별 마신 날 (월~일)', () => {
    const d = drinkByWeekday(settings, log(ci('2026-11-06', 'heavy'), ci('2026-11-13', 'moderate'), ci('2026-11-08', 'none')), '2026-12-06');
    expect(d).toEqual([0, 0, 0, 0, 2, 0, 0]);
  });
});

describe('backup', () => {
  it('저장한 백업을 그대로 불러온다', () => {
    const data = { version: 1 as const, settings, checkins: log(ci('2026-11-02', 'none')), urges: ['x'], celebrated: ['a#3'] };
    expect(fromBackup(toBackup(data))).toEqual(data);
  });
  it('다른 파일이나 깨진 값은 거절하거나 다듬는다', () => {
    expect(fromBackup('{"hello":1}')).toBeNull();
    expect(fromBackup('not json')).toBeNull();
    const n = normalize({ settings, checkins: { bad: ci('bad', 'none'), '2026-11-02': { date: 'x', drink: 'wine' } as unknown as CheckIn } });
    expect(Object.keys(n.checkins)).toEqual([]);
    expect(n.urges).toEqual([]);
  });
});

import { isCrisis } from '../../features/coach/safety';
import { demoReply } from '../../features/coach/demo';

describe('coach', () => {
  const ctx = { habits: ['술', '담배'], focus: '술', garlic: 20, streak: 5, comfort: false };
  it('위험 신호는 기기에서 먼저 잡는다', () => {
    expect(isCrisis('요즘 죽고 싶어')).toBe(true);
    expect(isCrisis('사라지고싶다')).toBe(true);
    expect(isCrisis('회식 너무 싫어')).toBe(false);
  });
  it('체험용 답은 상황에 맞게', () => {
    expect(demoReply('지금 너무 당겨', ctx, 0)).toContain('5일');
    expect(demoReply('내일 회식 있어', ctx, 0)).toContain('사이다');
    expect(demoReply('어제 못 참았어', ctx, 0)).toContain('괜찮아');
    expect(demoReply('담배 생각나', ctx, 0)).toContain('1544-9030');
    expect(demoReply('그냥', ctx, 1)).toContain('20일');
  });
});

import { eveningLine, eveningTimes } from '../../features/notify/plan';

describe('notify plan', () => {
  it('오늘 아직 안 했고 9시 전이면 오늘부터 7일', () => {
    const t = eveningTimes(new Date(2026, 11, 4, 18, 0), false);
    expect(t).toHaveLength(7);
    expect([t[0].getDate(), t[0].getHours(), t[0].getMinutes()]).toEqual([4, 21, 0]);
    expect(t[6].getDate()).toBe(10);
  });
  it('오늘 기록했거나 9시가 지났으면 내일부터 (월말 넘김 포함)', () => {
    expect(eveningTimes(new Date(2026, 11, 4, 10, 0), true)[0].getDate()).toBe(5);
    const late = eveningTimes(new Date(2026, 11, 31, 22, 0), false);
    expect([late[0].getFullYear(), late[0].getMonth(), late[0].getDate()]).toEqual([2027, 0, 1]);
  });
  it('문구는 돌아가며 나오고 비어 있지 않다', () => {
    expect(eveningLine(0)).not.toBe(eveningLine(1));
    expect(eveningLine(-3).length).toBeGreaterThan(5);
  });
});

import { PLANS } from '../../features/pro/purchases';
import { contactLine, isLegalId, LEGAL } from '../legal';

describe('legal', () => {
  it('두 문서 모두 요약과 본문이 있다', () => {
    for (const d of Object.values(LEGAL)) {
      expect(d.summary.length).toBeGreaterThan(0);
      expect(d.sections.every((s) => s.h && s.p.length > 0)).toBe(true);
    }
    expect(isLegalId('privacy') && isLegalId('terms') && !isLegalId('x')).toBe(true);
    expect(contactLine()).toMatch(/문의/);
  });
  it('약관의 가격·체험 기간이 유료 화면과 같다', () => {
    const text = LEGAL.terms.sections.flatMap((s) => s.p).join(' ');
    for (const p of PLANS) {
      expect(text).toContain(`${p.price.toLocaleString('ko-KR')}원`);
      expect(text).toContain(`${p.trialDays}일 무료 체험`);
    }
  });
});

import { findTheme, THEMES } from '../../features/share/types';

describe('card themes', () => {
  it('무료 테마는 첫 번째 하나, 모르는 값은 무료 테마로', () => {
    expect(THEMES.filter((t) => !t.pro).map((t) => t.id)).toEqual(['peach']);
    expect(findTheme('night').id).toBe('night');
    expect(findTheme('???').id).toBe('peach');
    expect(findTheme(null).id).toBe('peach');
  });
});
