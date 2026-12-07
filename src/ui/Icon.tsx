import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { ICONS, IconName, Shape } from './iconPaths';
import { c } from './tokens';

export type { IconName };

function Piece({ s, color }: { s: Shape; color: string }) {
  const fill = s.fill ? color : 'none';
  if ('d' in s) return <Path d={s.d} fill={fill} />;
  if ('circle' in s) return <Circle cx={s.circle[0]} cy={s.circle[1]} r={s.circle[2]} fill={fill} />;
  const [x, y, w, h, rx] = s.rect;
  return <Rect x={x} y={y} width={w} height={h} rx={rx} fill={fill} />;
}

/** 선 아이콘 하나 */
export function Icon({ name, size = 24, color = c.ink, stroke = 1.8 }: { name: IconName; size?: number; color?: string; stroke?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
      {ICONS[name].map((s, i) => (
        <Piece key={i} s={s} color={color} />
      ))}
    </Svg>
  );
}
