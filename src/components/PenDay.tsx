import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { penCircle } from '../lib/handdrawn';
import type { DayMark } from '../lib/stats';
import { colors, fonts } from '../lib/theme';

/** 날짜 숫자 + 펜 동그라미 (쉰 날: 빨강, 마신 날: 점선) */
export function PenDay({ d, seed, size = 44, dot }: { d: DayMark; seed: number; size?: number; dot?: boolean }) {
  const dim = d.status === 'future' || d.status === 'before';
  const h = Math.round(size * 0.9);
  return (
    <View style={{ width: size, height: h, alignItems: 'center', justifyContent: 'center' }}>
      {d.status === 'rest' || d.status === 'drink' ? (
        <Svg width={size} height={h} viewBox="0 0 44 40" style={StyleSheet.absoluteFill}>
          <Path
            d={penCircle(22, 20, 15, 13, seed)}
            fill="none"
            stroke={d.status === 'rest' ? colors.red : colors.ink}
            strokeWidth={d.today ? 2.6 : 2}
            strokeLinecap="round"
            strokeDasharray={d.status === 'drink' ? '3 4' : undefined}
          />
        </Svg>
      ) : null}
      <Text style={[s.num, d.today && s.today, dim && { color: colors.faint }]}>{d.day}</Text>
      {dot ? <View style={s.dot} /> : null}
    </View>
  );
}

export function dayLabel(d: DayMark) {
  return { rest: '간 쉬는 날', drink: '마신 날', future: '', before: '' }[d.status];
}

const s = StyleSheet.create({
  num: { fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  today: { fontFamily: fonts.heavy },
  dot: { position: 'absolute', bottom: 0, width: 4, height: 4, borderRadius: 2, backgroundColor: colors.ink },
});
