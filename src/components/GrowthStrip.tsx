import { StyleSheet, Text, View } from 'react-native';
import { LEVELS, LiverLevel } from '../lib/stats';
import { colors } from '../lib/theme';
import { LiverArt } from './Liver';

/** 간 성장 단계 5개를 한 줄로 보여준다. */
export function GrowthStrip({ current }: { current: LiverLevel | null }) {
  return (
    <View style={s.row}>
      {LEVELS.map((l) => {
        const on = l.level === current;
        const reached = current !== null && l.level <= current;
        return (
          <View key={l.level} style={[s.cell, on && s.cellOn]}>
            <View style={{ opacity: reached ? 1 : 0.35 }}>
              <LiverArt mood={l.level} size={48} />
            </View>
            <Text style={[s.name, on && s.nameOn]} numberOfLines={1}>
              {l.name}
            </Text>
            <Text style={s.days}>{l.from === 0 ? '시작' : `${l.from}일+`}</Text>
          </View>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 4 },
  cell: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 14 },
  cellOn: { backgroundColor: colors.primarySoft },
  name: { fontSize: 12, color: colors.sub, fontWeight: '600', marginTop: 2 },
  nameOn: { color: colors.primaryDark, fontWeight: '800' },
  days: { fontSize: 11, color: colors.faint, marginTop: 1 },
});
