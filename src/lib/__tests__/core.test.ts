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
import { ChatMsg, toSend, whyOf } from '../../features/coach/client';
import { GuideCtx, guideStep, NodeId, routeText } from '../../features/coach/guide';

describe('coach', () => {
  const ctx: GuideCtx = { kind: 'alcohol', name: '술', kept: 20, streak: 5, saved: '14만원', giftIn: 10 };
  it('위험 신호는 기기에서 먼저 잡는다', () => {
    expect(isCrisis('요즘 죽고 싶어')).toBe(true);
    expect(isCrisis('사라지고싶다')).toBe(true);
    expect(isCrisis('회식 너무 싫어')).toBe(false);
  });
  it('적은 말은 알맞은 갈래로, 모르면 아는 척하지 않는다', () => {
    const r = (s: string) => routeText(s, 'alcohol');
    expect(r('지금 너무 당겨')).toBe('crave');
    expect(r('더는 못 참겠어')).toBe('crave');
    expect(r('어제 못 참았어')).toBe('slip');
    expect(r('어제 마셨어')).toBe('slip');
    expect(r('오늘은 안 마셨어')).toBe('praise');
    expect(r('커피 마셨어')).toBe('heard');
    expect(r('내일 회식 있어')).toBe('party');
    expect(routeText('내일 회식 있어', 'shortform')).toBe('heard');
    expect(r('퇴사하고 싶다')).toBe('heard');
    expect(r('너 이름이 뭐야')).toBe('heard');
  });
  it('루파의 첫 화면에서 어디로 가도 막다른 길이 없고, 말이 비지 않는다', () => {
    const ctxs: GuideCtx[] = [ctx, { kind: 'custom', name: '커피', kept: 0, streak: 0, saved: null, giftIn: 1 }, { kind: 'smoking', name: '담배', kept: 120, streak: 120, saved: '54만원', giftIn: null }];
    for (const c of ctxs) {
      const seen = new Set<NodeId>();
      const queue: NodeId[] = ['root', 'heard'];
      while (queue.length) {
        const id = queue.pop()!;
        if (seen.has(id)) continue;
        seen.add(id);
        for (let n = 0; n < 9; n++) {
          const st = guideStep(id, c, n);
          expect(st.text.length).toBeGreaterThan(5);
          expect(st.text).not.toMatch(/undefined|null|false|NaN|우파|칸/);
          // '적어 줘'만 고를 게 없다 (아래 입력창에 적는 갈래)
          if (id !== 'write') expect(st.choices.length).toBeGreaterThan(0);
          for (const x of st.choices) queue.push(x.to);
        }
      }
      expect(seen.has('party')).toBe(c.kind === 'alcohol');
    }
  });
  it('참은 날과 아낀 것을 알려 준다', () => {
    expect(guideStep('why', ctx).text).toBe('벌써 20일 참았어. 그동안 14만원을 아꼈고, 전부 네가 해낸 거야. 10일만 더 가면 깜짝 선물도 와.');
    expect(guideStep('slip', ctx).text).toContain('20일은 그대로');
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

describe('AI 대화로 보내는 것', () => {
  const m = (text: string, at: string, p: Partial<ChatMsg> = {}): ChatMsg => ({ role: 'user', text, at, ...p });
  it('켜기 전에 이 폰에만 남긴다고 한 말은 보내지 않는다', () => {
    const log = [m('비밀 얘기', '2026-12-30T10:00:00.000Z'), m('안녕', '2026-12-31T10:00:01.000Z'), m('이렇게 말해 봐.', '2026-12-31T10:00:02.000Z', { role: 'assistant', quote: '저 운전해요', node: 'pSeat' })];
    expect(toSend(log, '2026-12-31T10:00:00.000Z')).toEqual([
      { role: 'user', content: '안녕' },
      { role: 'assistant', content: '이렇게 말해 봐. “저 운전해요”' },
    ]);
  });
  it('최근 10개까지만', () => {
    const log = Array.from({ length: 14 }, (_, i) => m(String(i), '2026-12-31T10:00:00.000Z'));
    expect(toSend(log, '2026-12-31T00:00:00.000Z').map((x) => x.content)).toEqual(['4', '5', '6', '7', '8', '9', '10', '11', '12', '13']);
  });
  it('서버가 거절한 이유', () => {
    expect([whyOf(402, 'not_pro'), whyOf(429, 'daily_limit'), whyOf(429, 'slow_down'), whyOf(503, 'busy')]).toEqual(['not_pro', 'limit', 'slow', 'net']);
  });
});
