import Svg, { Path, Rect } from 'react-native-svg';
import { colors } from '../lib/theme';

/** 자물쇠 아이콘 (Pro 잠금 표시) */
export function Lock({ size = 14, color = colors.faint }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
      <Rect x={5} y={10.5} width={14} height={10} rx={2.5} />
      <Path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5" />
    </Svg>
  );
}
