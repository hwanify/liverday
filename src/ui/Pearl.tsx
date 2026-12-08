import Svg, { Circle, Ellipse } from 'react-native-svg';
import { c } from './tokens';

/** 진주 한 알 (1·3·7·14·30·50·100일에 받는 것). 그라데이션 없이 면 세 장 */
export function Pearl({ size = 20, dim = false }: { size?: number; dim?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" opacity={dim ? 0.5 : 1}>
      <Circle cx={12} cy={12} r={10} fill={c.pearlShade} />
      <Circle cx={11} cy={11} r={8.4} fill={c.pearl} />
      <Ellipse cx={8.8} cy={8.2} rx={2.7} ry={1.8} fill={c.white} transform="rotate(-35 8.8 8.2)" />
      <Circle cx={12} cy={12} r={10} fill="none" stroke={c.pearlLine} strokeWidth={size < 18 ? 1.6 : size < 30 ? 1.2 : 0.9} />
    </Svg>
  );
}
