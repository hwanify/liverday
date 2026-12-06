import { StyleSheet, Text, View } from 'react-native';
import type { DayMark } from '../lib/stats';
import { colors, fonts } from '../lib/theme';
import { dayLabel, PenDay } from './PenDay';

/** 이번 주: 쉰 날은 빨간 펜 동그라미, 마신 날은 점선 동그라미 */
export function WeekRow({ days }: { days: DayMark[] }) {
  return (
    <View style={s.row}>
      {days.map((d, i) => (
        <View key={d.date} style={s.cell} accessibilityLabel={`${d.dow}요일 ${d.day}일 ${dayLabel(d)}`}>
          <Text style={[s.dow, d.dow === '일' && { color: colors.redText }]}>{d.dow}</Text>
          <PenDay d={d} seed={100 + i} />
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row' },
  cell: { flex: 1, alignItems: 'center', gap: 6 },
  dow: { fontFamily: fonts.bold, fontSize: 12, color: colors.sub },
});
