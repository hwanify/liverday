import Svg, { Path } from 'react-native-svg';
import { c } from './tokens';

export const GARLIC_BULB =
  'M12 3.2c.5 1.5 1.5 2.6 3 3.6 2.7 1.8 4.6 4 4.6 7.2 0 4-3.4 7-7.6 7s-7.6-3-7.6-7c0-3.2 1.9-5.4 4.6-7.2 1.5-1 2.5-2.1 3-3.6z';
export const GARLIC_CLOVES = 'M12 9c-1.8 2.8-1.8 8.2 0 11.2M12 9c1.8 2.8 1.8 8.2 0 11.2';

/** 마늘 한 알. tone: plain(크림+보라 줄) · solid(한 색 + 바탕색 줄) */
export function Garlic({
  size = 20,
  tone = 'plain',
  color = c.white,
  line = c.brand,
}: {
  size?: number;
  tone?: 'plain' | 'solid';
  /** solid 일 때 마늘 색 */
  color?: string;
  /** solid 일 때 줄 색 (보통 칸 바탕색) */
  line?: string;
}) {
  const fill = tone === 'plain' ? c.garlic : color;
  const stroke = tone === 'plain' ? c.garlicLine : line;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={GARLIC_BULB} fill={fill} stroke={tone === 'plain' ? c.garlicLine : 'none'} strokeWidth={1.4} strokeLinejoin="round" />
      <Path d={GARLIC_CLOVES} fill="none" stroke={stroke} strokeWidth={1.5} strokeLinecap="round" />
    </Svg>
  );
}
