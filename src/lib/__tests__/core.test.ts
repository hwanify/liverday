/// <reference types="jest" />
import { addDays, diffDays, isValidKey } from '../date';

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
