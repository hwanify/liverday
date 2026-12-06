import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { penCircle } from '../lib/handdrawn';
import type { DayMark } from '../lib/stats';
import { colors, fonts } from '../lib/theme';

/** 이번 주: 쉰 날은 빨간 펜 동그라미, 마신 날은 점선 동그라미 */
export function WeekRow({ days }: { days: DayMark[] }) {
  return (
    <View style={s.row}>
      {days.map((d, i) => {
        const dim = d.status === 'future' || d.status === 'before';
        return (
          <View key={d.date} style={s.cell} accessibilityLabel={`${d.dow}요일 ${d.day}일 ${label(d)}`}>
            <Text style={[s.dow, d.dow === '일' && { color: colors.redText }]}>{d.dow}</Text>
            <View style={s.numBox}>
              {d.status === 'rest' || d.status === 'drink' ? (
                <Svg width={44} height={40} viewBox="0 0 44 40" style={s.circle}>
                  <Path
                    d={penCircle(22, 20, 15, 13, 100 + i)}
                    fill="none"
                    stroke={d.status === 'rest' ? colors.red : colors.ink}
                    strokeWidth={d.today ? 2.6 : 2}
                    strokeLinecap="round"
                    strokeDasharray={d.status === 'drink' ? '3 4' : undefined}
                  />
                </Svg>
              ) : null}
              <Text style={[s.num, d.today && s.numToday, dim && { color: colors.faint }]}>{d.day}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

function label(d: DayMark) {
  return { rest: '간 쉬는 날', drink: '마신 날', future: '', before: '' }[d.status];
}

const s = StyleSheet.create({
  row: { flexDirection: 'row' },
  cell: { flex: 1, alignItems: 'center', gap: 6 },
  dow: { fontFamily: fonts.bold, fontSize: 12, color: colors.sub },
  numBox: { width: 44, height: 40, alignItems: 'center', justifyContent: 'center' },
  circle: { position: 'absolute', left: 0, top: 0 },
  num: { fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  numToday: { fontFamily: fonts.heavy },
});
