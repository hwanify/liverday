import { Redirect, router } from 'expo-router';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { GrowthStrip } from '../components/GrowthStrip';
import { Liver } from '../components/Liver';
import { MoodFace } from '../components/MoodFace';
import { Button, Rule, Screen, T } from '../components/ui';
import { WeekRow } from '../components/WeekRow';
import { addDays, fromKey } from '../lib/date';
import { bottles, won } from '../lib/format';
import { DRINK_LABEL, MOOD_LABEL } from '../lib/labels';
import { dailyLine, HANGOVER_MAIN, hangoverLine } from '../lib/lines';
import { BOTTLES_PER_SESSION, thisWeek } from '../lib/stats';
import { colors, fonts } from '../lib/theme';
import { useAppStore } from '../state/AppStore';

const WEEKDAY = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];

export default function Home() {
  const { loaded, data, stats } = useAppStore();
  if (!loaded) return <View style={{ flex: 1, backgroundColor: colors.paper }} />;
  if (!data.settings || !stats) return <Redirect href="/onboarding" />;

  const st = stats;
  const settings = data.settings;
  const today = fromKey(st.today);
  const sunday = today.getDay() === 0;
  const zero = st.streak === 0;
  const mood = st.hangover ? 'hangover' : st.level;
  const week = thisWeek(settings, data.checkins, st.today);
  const todayRec = data.checkins[st.today];
  const yesterday = addDays(st.today, -1);
  const needYesterday = yesterday >= settings.startDate && !data.checkins[yesterday];

  return (
    <Screen>
      <View style={s.header}>
        <Text style={s.logo}>간쉬는날</Text>
        <View style={{ flexDirection: 'row' }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="기록 달력"
            onPress={() => router.push('/history')}
            style={s.iconBtn}
          >
            <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <Path d="M4 6.5h16v13.5H4zM4 10.5h16M8.5 4v4M15.5 4v4" />
            </Svg>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="설정"
            onPress={() => router.push('/onboarding')}
            style={s.iconBtn}
          >
            <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={colors.ink} strokeWidth={2} strokeLinecap="round">
              <Path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
              <Circle cx={16} cy={7} r={2} />
              <Circle cx={10} cy={17} r={2} />
            </Svg>
          </Pressable>
        </View>
      </View>

      {/* 일력 한 장 */}
      <View style={s.pad}>
        <View style={s.binding}>
          {Array.from({ length: 7 }).map((_, i) => (
            <View key={i} style={s.hole} />
          ))}
        </View>
        <View style={s.page}>
          <View style={s.pageTop}>
            <Text style={s.date}>
              {today.getFullYear()}. {today.getMonth() + 1}. {today.getDate()}
            </Text>
            <Text style={[s.date, sunday && { color: colors.redText }]}>{WEEKDAY[today.getDay()]}</Text>
          </View>
          <View style={s.numRow}>
            <Text style={s.bigNum} accessibilityLabel={zero ? `지금까지 같이 쉰 날 ${st.totalRestDays}일` : `간 쉬는 날 ${st.streak}일째`}>
              {zero ? st.totalRestDays : st.streak}
            </Text>
            <View style={s.numLabel}>
              <Text style={s.numUnit}>{zero ? '일' : '일째'}</Text>
              <Text style={s.numCaption}>{zero ? '지금까지 같이 쉰 날' : '간 쉬는 날'}</Text>
            </View>
          </View>
          <Rule strong style={{ width: '62%', marginTop: 16, marginBottom: 12 }} />
          {st.hangover ? (
            <View style={s.quoteBox}>
              <Text style={s.quoteStrong}>{HANGOVER_MAIN}</Text>
              <Text style={s.quote}>{hangoverLine(st.today)}</Text>
            </View>
          ) : (
            <View style={s.quoteBox}>
              <Text style={s.quote}>{dailyLine(st.today, st.level)}</Text>
            </View>
          )}
          <Text style={s.quoteBy}>{st.hangover ? '해장 모드 · 간이 하는 말' : '간이 하는 말'}</Text>
        </View>
        <View style={s.pageEdge1} />
        <View style={s.pageEdge2} />
        <View style={s.liver} pointerEvents="none">
          <Liver mood={mood} size={158} />
        </View>
      </View>

      {/* 오늘 체크인 */}
      {todayRec ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="오늘 기록 고치기"
          onPress={() => router.push('/checkin')}
          style={({ pressed }) => [s.done, pressed && { opacity: 0.75 }]}
        >
          <View style={s.doneStamp}>
            <Text style={s.doneStampText}>오늘 기록</Text>
          </View>
          <Text style={s.doneText} numberOfLines={1}>
            {todayRec.drink === 'none' ? '간 쉬는 날' : `${DRINK_LABEL[todayRec.drink]} · 해장 모드`}
            {todayRec.mood ? ` · ${MOOD_LABEL[todayRec.mood]}` : ''}
          </Text>
          {todayRec.mood ? <MoodFace mood={todayRec.mood} color={colors.sub} size={20} /> : null}
          <Text style={s.doneEdit}>고치기</Text>
        </Pressable>
      ) : (
        <Button title="오늘 기록하기" onPress={() => router.push('/checkin')} />
      )}
      {needYesterday ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/checkin', params: { date: yesterday } })}
          style={s.yday}
          hitSlop={8}
        >
          <Text style={s.ydayText}>어제 기록도 남기기 →</Text>
        </Pressable>
      ) : null}

      {/* 장부 */}
      <View style={s.ledger}>
        <Rule strong />
        <Row label="아낀 술값" value={won(st.savedMoney)} />
        <Rule />
        <Row label="안 마신 소주" value={`${bottles(st.savedBottles)}병`} />
        <Rule />
        <Row label="지금까지 쉰 날" value={`${st.totalRestDays}일`} />
        <Rule />
        <Row label="최고 연속" value={`${st.bestStreak}일`} />
        <Rule strong />
        <T variant="small" style={{ marginTop: 8 }}>
          주 {bottles(settings.weeklyBottles)}병 · 1회 {won(settings.costPerSession)} 기준 추정 (한 번에 {BOTTLES_PER_SESSION}병으로 계산)
        </T>
      </View>

      {/* 이번 주 */}
      <View style={s.section}>
        <View style={s.sectionHead}>
          <Text style={s.sectionTitle}>이번 주</Text>
          <Pressable accessibilityRole="link" onPress={() => router.push('/history')} hitSlop={10}>
            <Text style={s.more}>전체 기록 →</Text>
          </Pressable>
        </View>
        <View style={{ marginTop: 10 }}>
          <WeekRow days={week} />
        </View>
        <T variant="small" style={{ marginTop: 8 }}>
          {zero
            ? '내일부터 다시 1일째. 지난 날은 그대로 있어요.'
            : st.nextLevel
              ? `${st.nextLevel.daysLeft}일 더 쉬면 간이 '${st.nextLevel.name}' 단계가 돼요.`
              : '최고 단계! 매일 반짝이는 중.'}
        </T>
      </View>

      {/* 성장 단계 */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>간 성장 단계</Text>
        <View style={{ marginTop: 10 }}>
          <GrowthStrip current={st.hangover ? null : st.level} />
        </View>
        <T variant="small" style={{ marginTop: 8 }}>
          연속으로 쉰 날만큼 기운을 차려요. 다시 마셔도 혼나지 않아요.
        </T>
      </View>

      <Pressable accessibilityRole="link" onPress={() => Linking.openURL('tel:15770199')} style={s.crisis}>
        <Text style={s.crisisText}>
          많이 힘든 날엔 <Text style={s.crisisLink}>정신건강위기상담 1577-0199</Text>
        </Text>
      </Pressable>
    </Screen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={s.row}>
      <Text style={s.rowLabel}>{label}</Text>
      <Text style={s.rowValue}>{value}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10 },
  logo: { fontFamily: fonts.heavy, fontSize: 18, color: colors.ink, letterSpacing: -0.4 },
  iconBtn: { width: 44, height: 44, marginRight: -10, alignItems: 'center', justifyContent: 'center' },
  pad: { marginTop: 8, marginBottom: 30 },
  binding: {
    height: 20,
    backgroundColor: colors.ink,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
  },
  hole: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.paper },
  page: { backgroundColor: colors.page, paddingHorizontal: 18, paddingTop: 14, paddingBottom: 20 },
  pageEdge1: { height: 4, marginHorizontal: 2, backgroundColor: colors.page, borderBottomWidth: 1, borderColor: colors.pageEdge },
  pageEdge2: { height: 4, marginHorizontal: 5, backgroundColor: colors.page, borderBottomWidth: 1, borderColor: colors.pageEdge },
  pageTop: { flexDirection: 'row', justifyContent: 'space-between' },
  date: { fontFamily: fonts.bold, fontSize: 13, color: colors.ink },
  numRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, marginTop: 6 },
  bigNum: {
    fontFamily: fonts.num,
    fontSize: 168,
    lineHeight: 150,
    color: colors.redBig,
    letterSpacing: -3,
    marginLeft: -4,
    includeFontPadding: false,
  },
  numLabel: { paddingBottom: 10 },
  numUnit: { fontFamily: fonts.heavy, fontSize: 22, color: colors.ink, lineHeight: 30 },
  numCaption: { fontFamily: fonts.regular, fontSize: 15, color: colors.sub, lineHeight: 21 },
  quoteBox: { maxWidth: 188, gap: 2 },
  quote: { fontFamily: fonts.regular, fontSize: 15.5, lineHeight: 25, color: colors.ink },
  quoteStrong: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 25, color: colors.ink },
  quoteBy: { fontFamily: fonts.regular, fontSize: 12, color: colors.sub, marginTop: 6 },
  liver: { position: 'absolute', right: -16, bottom: -26 },
  done: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 56,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: colors.ink,
    borderRadius: 6,
  },
  doneStamp: { borderWidth: 1.5, borderColor: colors.red, borderRadius: 3, paddingHorizontal: 5, paddingVertical: 1, transform: [{ rotate: '-4deg' }] },
  doneStampText: { fontFamily: fonts.heavy, fontSize: 11, color: colors.redText },
  doneText: { flex: 1, fontFamily: fonts.bold, fontSize: 15, color: colors.ink },
  doneEdit: { fontFamily: fonts.regular, fontSize: 13, color: colors.sub, textDecorationLine: 'underline' },
  yday: { alignSelf: 'flex-start', paddingVertical: 10 },
  ydayText: { fontFamily: fonts.bold, fontSize: 14, color: colors.sub, textDecorationLine: 'underline' },
  more: { fontFamily: fonts.bold, fontSize: 13, color: colors.sub },
  ledger: { marginTop: 22 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingVertical: 12 },
  rowLabel: { fontFamily: fonts.regular, fontSize: 15, color: colors.ink },
  rowValue: { fontFamily: fonts.bold, fontSize: 19, color: colors.ink, fontVariant: ['tabular-nums'] },
  section: { marginTop: 26 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 },
  sectionTitle: { fontFamily: fonts.bold, fontSize: 15, color: colors.ink },
  crisis: { marginTop: 28, paddingVertical: 10 },
  crisisText: { fontFamily: fonts.regular, fontSize: 12, color: colors.sub },
  crisisLink: { textDecorationLine: 'underline', color: colors.ink },
});
