import { Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors, fonts } from '../lib/theme';

function star(cx: number, cy: number, r: number) {
  return `M${cx} ${cy - r}Q${cx} ${cy} ${cx + r} ${cy}Q${cx} ${cy} ${cx} ${cy + r}Q${cx} ${cy} ${cx - r} ${cy}Q${cx} ${cy} ${cx} ${cy - r}Z`;
}

/** 칭찬 도장 하나. kind: normal(코랄) · special(보라) · gold(Pro) */
export function StampMark({
  size = 52,
  kind = 'normal',
  label = '쉼',
  tilt = 0,
}: {
  size?: number;
  kind?: 'normal' | 'special' | 'gold';
  label?: string;
  tilt?: number;
}) {
  const c = kind === 'gold' ? '#E8A913' : kind === 'special' ? colors.violet : colors.primary;
  return (
    <View style={{ width: size, height: size, transform: [{ rotate: `${tilt}deg` }] }}>
      <Svg width={size} height={size} viewBox="0 0 60 60" style={{ position: 'absolute' }}>
        <Circle cx={30} cy={30} r={27} fill="none" stroke={c} strokeWidth={3} />
        <Circle cx={30} cy={30} r={21.5} fill={c} />
        <Circle cx={30} cy={30} r={18} fill="none" stroke="#fff" strokeWidth={1.2} strokeDasharray="2.5 2.5" opacity={0.7} />
        {kind !== 'normal' ? <Path d={star(46, 12, 7)} fill={colors.sun} stroke="#fff" strokeWidth={1.2} /> : null}
      </Svg>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: fonts.heavy, fontSize: size * 0.3, color: '#fff' }}>{label}</Text>
      </View>
    </View>
  );
}

/** 빈 칸 */
export function StampSlot({ size = 52, no }: { size?: number; no: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 1.5,
        borderColor: colors.line,
        borderStyle: 'dashed',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ fontFamily: fonts.bold, fontSize: size * 0.26, color: colors.faint }}>{no}</Text>
    </View>
  );
}

/** 도장마다 살짝 다른 각도 (항상 같은 값) */
export const tiltFor = (no: number) => (((no * 37) % 19) - 9) * 1.4;
