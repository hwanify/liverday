import type { DrinkLevel, Mood } from './types';

export const DRINK_OPTIONS: { value: DrinkLevel; label: string; sub: string }[] = [
  { value: 'none', label: '안 마심', sub: '간 쉬는 날' },
  { value: 'moderate', label: '적당히', sub: '조금이라도 마셨어요' },
  { value: 'heavy', label: '과음', sub: '많이 마셨어요' },
];

export const DRINK_LABEL: Record<DrinkLevel, string> = { none: '안 마심', moderate: '적당히', heavy: '과음' };

export const MOOD_OPTIONS: { value: Mood; label: string }[] = [
  { value: 'great', label: '아주 좋아' },
  { value: 'good', label: '좋아' },
  { value: 'meh', label: '그냥 그래' },
  { value: 'low', label: '별로야' },
  { value: 'bad', label: '힘들어' },
];

export const MOOD_LABEL: Record<Mood, string> = {
  great: '아주 좋아',
  good: '좋아',
  meh: '그냥 그래',
  low: '별로야',
  bad: '힘들어',
};
