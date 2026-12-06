import Svg, { Circle, Path } from 'react-native-svg';
import type { Mood } from '../lib/types';

const MOUTH: Record<Mood, string> = {
  great: 'M7.5 13.5 Q12 19.5 16.5 13.5',
  good: 'M8 14.5 Q12 17.5 16 14.5',
  meh: 'M8.5 15.5 L15.5 15.5',
  low: 'M8 16.5 Q12 13.5 16 16.5',
  bad: 'M8 17.5 Q12 12.5 16 17.5',
};

/** 손그림 느낌의 작은 기분 얼굴 */
export function MoodFace({ mood, color, size = 26 }: { mood: Mood; color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round">
      <Path d="M12 2.2 C17.6 2 21.9 6.4 21.8 12.1 C21.7 17.6 17.4 21.9 11.9 21.8 C6.3 21.7 2.1 17.3 2.2 11.8 C2.3 6.5 6.6 2.4 12.6 2.3" />
      <Circle cx={8.8} cy={9.6} r={1.1} fill={color} stroke="none" />
      <Circle cx={15.2} cy={9.6} r={1.1} fill={color} stroke="none" />
      <Path d={MOUTH[mood]} />
    </Svg>
  );
}
