import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Lock } from '../../components/Lock';
import { LiverArt } from '../../components/Liver';
import { BackLink, Card, Screen, T } from '../../components/ui';
import { usePro } from '../../features/pro/ProProvider';
import { GUIDES } from '../../lib/guide';
import { colors, fonts } from '../../lib/theme';

/** 회식 생존 가이드 목록 */
export default function GuideList() {
  const { isPro } = usePro();
  const free = GUIDES.filter((g) => !g.pro).length;

  return (
    <Screen tint="violet">
      <BackLink />
      <View style={s.hero}>
        <View style={{ flex: 1 }}>
          <T variant="title">회식 생존 가이드</T>
          <T variant="sub" style={{ marginTop: 4 }}>
            {'자리 가기 전, 화장실에서 몰래\n꺼내 보는 3분짜리 요령'}
          </T>
        </View>
        <LiverArt mood={3} size={104} />
      </View>

      <View style={{ gap: 10 }}>
        {GUIDES.map((g, i) => {
          const locked = g.pro && !isPro;
          return (
            <Pressable key={g.id} accessibilityRole="button" accessibilityLabel={`${g.title}${locked ? ', Pro' : ''}`} onPress={() => router.push(`/guide/${g.id}`)}>
              {({ pressed }) => (
                <Card style={[s.item, pressed && { transform: [{ scale: 0.985 }] }]}>
                  <View style={[s.num, locked && { backgroundColor: colors.line }]}>
                    <Text style={[s.numText, locked && { color: colors.faint }]}>{i + 1}</Text>
                  </View>
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text style={s.kicker}>
                      {g.kicker} · {g.mins}분
                    </Text>
                    <Text style={s.title}>{g.title}</Text>
                  </View>
                  {locked ? (
                    <View style={s.proPill}>
                      <Lock size={12} color="#B07D00" />
                      <Text style={s.proPillText}>Pro</Text>
                    </View>
                  ) : (
                    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors.faint} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
                      <Path d="M9 5l7 7-7 7" />
                    </Svg>
                  )}
                </Card>
              )}
            </Pressable>
          );
        })}
      </View>

      {!isPro ? (
        <T variant="small" style={{ textAlign: 'center', marginTop: 16 }}>
          {free}편은 무료, 나머지는 Pro에서 열려요.
        </T>
      ) : null}
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', paddingTop: 8, paddingBottom: 16 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
  num: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.violetSoft, alignItems: 'center', justifyContent: 'center' },
  numText: { fontFamily: fonts.heavy, fontSize: 15, color: colors.violet },
  kicker: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.violet },
  title: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 23, color: colors.ink },
  proPill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.sunSoft, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  proPillText: { fontFamily: fonts.bold, fontSize: 12, color: '#B07D00' },
});
