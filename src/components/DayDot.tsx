import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { DayMark } from '../lib/stats';
import { colors, fonts } from '../lib/theme';

/** 하루 동그라미: 쉰 날=코랄 체크, 마신 날=보라(해장), 오늘=테두리 */
export function DayDot({ d, size = 36, showNum = true, dot }: { d: DayMark; size?: number; showNum?: boolean; dot?: boolean }) {
  const rest = d.status === 'rest';
  const drink = d.status === 'drink';
  const dim = d.status === 'future' || d.status === 'before';
  return (
    <View style={{ alignItems: 'center', gap: 3 }}>
      <View
        style={[
          s.dot,
          { width: size, height: size, borderRadius: size / 2 },
          rest && { backgroundColor: colors.primary },
          drink && { backgroundColor: colors.violetSoft },
          dim && { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.line, borderStyle: 'dashed' },
          d.today && { borderWidth: 2.5, borderColor: colors.ink, borderStyle: 'solid' },
        ]}
      >
        {rest && !showNum ? (
          <Svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M5 12.5l4.5 4.5L19 7.5" />
          </Svg>
        ) : drink && !showNum ? (
          <Svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="none" stroke={colors.violet} strokeWidth={2.6} strokeLinecap="round">
            <Path d="M4 13c2.5-3 4.5-3 7 0s4.5 3 7 0" />
          </Svg>
        ) : showNum ? (
          <Text
            style={[
              s.num,
              { fontSize: size * 0.4 },
              rest && { color: colors.white },
              drink && { color: colors.violet },
              dim && { color: colors.faint, fontFamily: fonts.regular },
            ]}
          >
            {d.day}
          </Text>
        ) : null}
      </View>
      {dot !== undefined ? <View style={[s.mini, { opacity: dot ? 1 : 0 }]} /> : null}
    </View>
  );
}

const s = StyleSheet.create({
  dot: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.line },
  num: { fontFamily: fonts.bold, color: colors.ink },
  mini: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.sub },
});
