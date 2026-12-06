import { addDays } from './date';
import type { Stats } from './stats';

export const MILESTONES = [3, 7, 30, 100] as const;
export type Milestone = (typeof MILESTONES)[number];

/** 이번 연속 기록이 시작된 날 */
export function runStart(stats: Stats) {
  return addDays(stats.today, -(stats.streak - 1));
}

export function milestoneKey(stats: Stats, days: number) {
  return `${runStart(stats)}#${days}`;
}

/** 아직 축하 안 한 마일스톤 키 전부 + 그중 가장 큰 일 수 */
export function pendingMilestones(stats: Stats, celebrated: string[]) {
  if (stats.streak <= 0) return { keys: [] as string[], top: null as Milestone | null };
  const reached = MILESTONES.filter((m) => stats.streak >= m);
  const keys = reached.map((m) => milestoneKey(stats, m)).filter((k) => !celebrated.includes(k));
  const top = keys.length ? reached[reached.length - 1] : null;
  return { keys, top };
}

export const MILESTONE_COPY: Record<Milestone, { title: string; line: string }> = {
  3: { title: '사흘 연속 간 쉬는 날', line: '시작이 제일 어려운 건데, 벌써 해냈어. 나 좀 살 것 같아.' },
  7: { title: '일주일 내내 간이 쉬었어요', line: '회식 핑계 다 피하고 일주일. 나 오늘 좀 울컥해.' },
  30: { title: '한 달! 간이 반짝반짝해요', line: '한 달 동안 같이 쉬었어. 이제 나 거울 보는 게 즐거워.' },
  100: { title: '100일, 진짜 대단해요', line: '100일이야. 이건 그냥 대단한 거야. 고마워, 진심으로.' },
};
