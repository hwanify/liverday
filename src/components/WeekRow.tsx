import { StyleSheet, Text, View } from 'react-native';
import type { DayMark } from '../lib/stats';
import { colors, fonts } from '../lib/theme';
import { DayDot } from './DayDot';

const LABEL = { rest: '간 쉬는 날', drink: '마신 날', future: '', before: '' };

/** 이번 주 7일 */
export function WeekRow({ days }: { days: DayMark[] }) {
  return (
    <View style={s.row}>
      {days.map((d) => (
        <View key={d.date} style={s.cell} accessibilityLabel={`${d.dow}요일 ${d.day}일 ${LABEL[d.status]}`}>
          <Text style={[s.dow, d.today && { color: colors.ink }]}>{d.dow}</Text>
          <DayDot d={d} showNum={false} size={36} />
          <Text style={[s.num, d.today && { color: colors.ink, fontFamily: fonts.heavy }]}>{d.day}</Text>
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row' },
  cell: { flex: 1, alignItems: 'center', gap: 6 },
  dow: { fontFamily: fonts.bold, fontSize: 12, color: colors.faint },
  num: { fontFamily: fonts.bold, fontSize: 12, color: colors.sub },
});
