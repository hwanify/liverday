import Constants from 'expo-constants';
import { Redirect, router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { LiverArt } from '../../components/Liver';
import { Card, Screen, T } from '../../components/ui';
import { formatKorean } from '../../lib/date';
import { bottles, won } from '../../lib/format';
import { colors, fonts } from '../../lib/theme';
import { useAppStore } from '../../state/AppStore';

/** 나: 내 설정, 도움 받을 곳, 앱 정보 */
export default function Me() {
  const { loaded, data, stats } = useAppStore();
  if (!loaded) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  if (!data.settings || !stats) return <Redirect href="/onboarding" />;
  const st = data.settings;

  return (
    <Screen bottom={false}>
      <View style={s.top}>
        <LiverArt mood={stats.hangover ? 'hangover' : stats.level} size={96} />
        <View style={{ flex: 1 }}>
          <T variant="title">내 간</T>
          <T variant="sub">
            {formatKorean(st.startDate)}부터{'\n'}같이 쉰 날 {stats.totalRestDays}일
          </T>
        </View>
      </View>

      <Pressable accessibilityRole="button" onPress={() => router.push('/paywall')}>
        <Card tone="dark" style={s.pro}>
          <Text style={s.proKicker}>간쉬는날 Pro</Text>
          <Text style={s.proTitle}>간 대리 코치, 월간 리포트,{'\n'}회식 생존 가이드 전체</Text>
          <Text style={s.proSub}>7일 무료 체험 · 지금 기능은 계속 무료예요 ›</Text>
        </Card>
      </Pressable>

      <T variant="label" style={s.groupLabel}>
        내 기준
      </T>
      <Card style={s.list}>
        <Row title="시작한 날" value={formatKorean(st.startDate)} onPress={() => router.push('/onboarding')} />
        <Row title="일주일 평균" value={`소주 ${bottles(st.weeklyBottles)}병`} onPress={() => router.push('/onboarding')} />
        <Row title="한 번 마실 때" value={won(st.costPerSession)} onPress={() => router.push('/onboarding')} last />
      </Card>

      <T variant="label" style={s.groupLabel}>
        도움
      </T>
      <Card style={s.list}>
        <Row title="칭찬 도장판" onPress={() => router.push('/stamps')} />
        <Row title="자랑 카드 만들기" onPress={() => router.push('/share')} />
        <Row title="회식 생존 가이드" onPress={() => router.push('/guide')} />
        <Row title="술 당길 때" onPress={() => router.push('/craving')} />
        <Row title="도움 받을 곳 (상담 전화)" onPress={() => router.push('/help')} last />
      </Card>

      <T variant="small" style={{ marginTop: 18, textAlign: 'center' }}>
        모든 기록은 이 기기에만 저장돼요. 서버로 보내지 않아요.{'\n'}간쉬는날 {Constants.expoConfig?.version ?? ''}
      </T>
    </Screen>
  );
}

function Row({ title, value, onPress, last }: { title: string; value?: string; onPress: () => void; last?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.row, !last && s.rowLine, pressed && { opacity: 0.6 }]}>
      <Text style={s.rowTitle}>{title}</Text>
      {value ? <Text style={s.rowValue}>{value}</Text> : null}
      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors.faint} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M9 5l7 7-7 7" />
      </Svg>
    </Pressable>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingTop: 18, paddingBottom: 18 },
  pro: { gap: 6 },
  proKicker: { fontFamily: fonts.bold, fontSize: 13, color: colors.sun },
  proTitle: { fontFamily: fonts.heavy, fontSize: 19, lineHeight: 27, color: colors.white },
  proSub: { fontFamily: fonts.regular, fontSize: 13.5, color: 'rgba(255,255,255,0.75)' },
  groupLabel: { marginTop: 22, marginBottom: 8, marginLeft: 6 },
  list: { paddingVertical: 4, paddingHorizontal: 18 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 54 },
  rowLine: { borderBottomWidth: 1, borderColor: colors.line },
  rowTitle: { flex: 1, fontFamily: fonts.bold, fontSize: 15.5, color: colors.ink },
  rowValue: { fontFamily: fonts.regular, fontSize: 14, color: colors.sub },
});
