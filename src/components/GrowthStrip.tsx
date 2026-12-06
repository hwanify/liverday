import { StyleSheet, Text, View } from 'react-native';
import { LEVELS, LiverLevel } from '../lib/stats';
import { colors, fonts } from '../lib/theme';
import { LiverArt } from './Liver';

/** 간 성장 단계 5개 */
export function GrowthStrip({ current }: { current: LiverLevel | null }) {
  return (
    <View style={s.row}>
      {LEVELS.map((l) => {
        const on = l.level === current;
        const reached = current === null || l.level <= current;
        return (
          <View key={l.level} style={[s.cell, on && s.cellOn]}>
            <View style={{ opacity: reached ? 1 : 0.3 }}>
              <LiverArt mood={l.level} size={52} />
            </View>
            <Text style={[s.name, on && { color: colors.primaryDark }]} numberOfLines={1}>
              {l.name}
            </Text>
            <Text style={s.days}>{l.from === 0 ? '시작' : `${l.from}일`}</Text>
          </View>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: 4 },
  cell: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 16 },
  cellOn: { backgroundColor: colors.primarySoft },
  name: { fontFamily: fonts.bold, fontSize: 12, color: colors.sub, marginTop: 4 },
  days: { fontFamily: fonts.regular, fontSize: 11, color: colors.faint, marginTop: 1 },
});
