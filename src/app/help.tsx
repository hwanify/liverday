import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { BackLink, Card, Screen, T } from '../components/ui';
import { colors, fonts } from '../lib/theme';

const LINES = [
  { num: '1577-0199', tel: '15770199', name: '정신건강위기상담', desc: '마음이 많이 힘들 때 · 24시간' },
  { num: '109', tel: '109', name: '자살예방상담', desc: '스스로를 해치고 싶은 생각이 들 때 · 24시간' },
  { num: '119', tel: '119', name: '응급 상황', desc: '지금 몸이 많이 위험할 때' },
];

/** 도움 받을 곳 */
export default function Help() {
  return (
    <Screen tint="violet">
      <BackLink />
      <T variant="display" style={{ marginTop: 14 }}>
        혼자 버티지 않아도 돼요
      </T>
      <T variant="sub" style={{ marginTop: 6 }}>
        누르면 바로 전화가 연결돼요.
      </T>

      <View style={{ gap: 12, marginTop: 20 }}>
        {LINES.map((l) => (
          <Pressable
            key={l.tel}
            accessibilityRole="button"
            accessibilityLabel={`${l.name} ${l.num} 전화하기`}
            onPress={() => Linking.openURL(`tel:${l.tel}`)}
            style={({ pressed }) => [pressed && { opacity: 0.85 }]}
          >
            <Card style={s.line}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.name}>{l.name}</Text>
                <Text style={s.num}>{l.num}</Text>
                <Text style={s.desc}>{l.desc}</Text>
              </View>
              <View style={s.call}>
                <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                  <Path d="M6.6 3.5h2.8l1.4 4.2-2 1.4a12 12 0 0 0 6.1 6.1l1.4-2 4.2 1.4v2.8a2 2 0 0 1-2.2 2A17.5 17.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z" />
                </Svg>
              </View>
            </Card>
          </Pressable>
        ))}
      </View>

      <Card style={{ marginTop: 18 }}>
        <T variant="h2">술 문제로 상담받고 싶다면</T>
        <T variant="sub" style={{ marginTop: 6 }}>
          지역 정신건강복지센터나 중독관리통합지원센터에서 상담을 받을 수 있어요. 어디로 가야 할지 모르겠으면 1577-0199에
          물어봐도 돼요.
        </T>
      </Card>
      <T variant="small" style={{ marginTop: 16 }}>
        간쉬는날은 진단이나 치료를 대신하지 않아요.
      </T>
    </Screen>
  );
}

const s = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  name: { fontFamily: fonts.bold, fontSize: 14, color: colors.sub },
  num: { fontFamily: fonts.heavy, fontSize: 26, color: colors.ink, letterSpacing: -0.5 },
  desc: { fontFamily: fonts.regular, fontSize: 13, color: colors.sub },
  call: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
});
