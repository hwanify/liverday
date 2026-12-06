import { Redirect, router } from 'expo-router';
import { useEffect } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { GrowthStrip } from '../../components/GrowthStrip';
import { InstallNudge } from '../../components/InstallNudge';
import { Liver } from '../../components/Liver';
import { MoodFace } from '../../components/MoodFace';
import { Button, Card, Ring, Screen, T } from '../../components/ui';
import { WeekRow } from '../../components/WeekRow';
import { addDays, fromKey } from '../../lib/date';
import { bottles, won } from '../../lib/format';
import { DRINK_LABEL, MOOD_LABEL } from '../../lib/labels';
import { dailyLine, HANGOVER_MAIN, hangoverLine } from '../../lib/lines';
import { pendingMilestones } from '../../lib/milestones';
import { collectStamps } from '../../lib/stamps';
import { StampMark, tiltFor } from '../../components/StampMark';
import { LEVELS, thisWeek } from '../../lib/stats';
import { colors, fonts } from '../../lib/theme';
import { useAppStore } from '../../state/AppStore';

const WEEKDAY = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];

function greeting(h: number) {
  if (h < 5) return '늦은 밤이에요';
  if (h < 11) return '좋은 아침이에요';
  if (h < 17) return '오늘 하루 어때요';
  return '오늘도 수고했어요';
}

export default function Home() {
  const { loaded, data, stats, markCelebrated } = useAppStore();

  // 마일스톤에 닿으면 한 번 축하 (다시 시작한 연속 기록이면 또 축하)
  const pending = stats ? pendingMilestones(stats, data.celebrated) : null;
  const pendingKey = pending?.keys.join(',') ?? '';
  useEffect(() => {
    if (!pending || !pending.top) return;
    const top = pending.top;
    markCelebrated(pending.keys).then(() => router.push(`/milestone?d=${top}`));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingKey]);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  if (!data.settings || !stats) return <Redirect href="/onboarding" />;

  const st = stats;
  const settings = data.settings;
  const now = new Date();
  const today = fromKey(st.today);
  const zero = st.streak === 0;
  const mood = st.hangover ? 'hangover' : st.level;
  const week = thisWeek(settings, data.checkins, st.today);
  const todayRec = data.checkins[st.today];
  const yesterday = addDays(st.today, -1);
  const needYesterday = yesterday >= settings.startDate && !data.checkins[yesterday];
  const stamps = collectStamps(settings, data.checkins, st.today);

  const cur = LEVELS[st.level];
  const next = LEVELS[st.level + 1];
  const progress = next ? (st.streak - cur.from) / (next.from - cur.from) : 1;

  return (
    <Screen bottom={false}>
      <View style={s.header}>
        <View>
          <T variant="label">
            {today.getMonth() + 1}월 {today.getDate()}일 {WEEKDAY[today.getDay()]}
          </T>
          <T variant="title" style={{ marginTop: 2 }}>
            {greeting(now.getHours())}
          </T>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="설정" onPress={() => router.push('/me')} style={s.avatar}>
          <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={colors.ink} strokeWidth={2} strokeLinecap="round">
            <Path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
            <Path d="M16 5v4M10 15v4" />
          </Svg>
        </Pressable>
      </View>

      {/* 메인: 진행 링 + 간 + 연속 일 수 */}
      <Card style={s.hero}>
        <View style={s.badgeRow}>
          <View style={[s.badge, st.hangover && { backgroundColor: colors.violetSoft }]}>
            <Text style={[s.badgeText, st.hangover && { color: colors.violet }]}>
              {st.hangover ? '해장 모드' : `간 상태 · ${cur.name}`}
            </Text>
          </View>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="자랑 카드 만들기" onPress={() => router.push('/share')} style={s.shareBtn} hitSlop={8}>
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.sub} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 13v6a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6" />
          </Svg>
        </Pressable>
        <Ring size={232} stroke={14} progress={st.hangover ? 0 : progress} color={colors.primary}>
          <Liver mood={mood} size={168} />
        </Ring>
        <View style={s.countRow}>
          <Text style={s.count} accessibilityLabel={zero ? `지금까지 같이 쉰 날 ${st.totalRestDays}일` : `간 쉬는 날 ${st.streak}일째`}>
            {zero ? st.totalRestDays : st.streak}
          </Text>
          <Text style={s.countUnit}>{zero ? '일' : '일째'}</Text>
        </View>
        <T variant="sub" style={{ textAlign: 'center' }}>
          {zero ? '지금까지 같이 쉰 날 · 내일부터 다시 1일째' : '연속 간 쉬는 날'}
        </T>
        {!zero && next ? (
          <T variant="small" style={{ textAlign: 'center', marginTop: 4 }}>
            {next.from - st.streak}일 더 쉬면 &apos;{next.name}&apos;
          </T>
        ) : null}
      </Card>

      {/* 간이 하는 말 */}
      <View style={s.bubble}>
        <View style={s.bubbleTail} />
        {st.hangover ? <Text style={s.bubbleStrong}>{HANGOVER_MAIN}</Text> : null}
        <Text style={s.bubbleText}>{st.hangover ? hangoverLine(st.today) : dailyLine(st.today, st.level)}</Text>
        <Text style={s.bubbleBy}>오늘 간이 하는 말</Text>
      </View>

      {/* 오늘 체크인 */}
      {todayRec ? (
        <Pressable accessibilityRole="button" accessibilityLabel="오늘 기록 고치기" onPress={() => router.push('/checkin')}>
          <Card style={s.doneCard}>
            <View style={s.check}>
              <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
                <Path d="M5 12.5l4.5 4.5L19 7.5" />
              </Svg>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.doneTitle}>오늘 기록 완료</Text>
              <Text style={s.doneSub} numberOfLines={1}>
                {todayRec.drink === 'none' ? '간 쉬는 날' : `${DRINK_LABEL[todayRec.drink]} · 해장 모드`}
                {todayRec.mood ? ` · ${MOOD_LABEL[todayRec.mood]}` : ''}
              </Text>
            </View>
            {todayRec.mood ? <MoodFace mood={todayRec.mood} color={colors.sub} size={24} /> : null}
            <Text style={s.edit}>고치기</Text>
          </Card>
        </Pressable>
      ) : (
        <Card style={s.ciCard}>
          <View style={{ flex: 1 }}>
            <Text style={s.ciTitle}>오늘은 어땠어요?</Text>
            <Text style={s.ciSub}>10초면 끝나요. 마신 날도 괜찮아요.</Text>
          </View>
          <Button title="기록하기" onPress={() => router.push('/checkin')} style={{ minHeight: 48, paddingHorizontal: 18 }} />
        </Card>
      )}
      {needYesterday ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/checkin', params: { date: yesterday } })}
          style={s.yday}
          hitSlop={8}
        >
          <Text style={s.ydayText}>어제 기록도 남기기 ›</Text>
        </Pressable>
      ) : null}

      <InstallNudge ready={Object.keys(data.checkins).length > 0} />

      {/* 칭찬 도장 */}
      <Pressable accessibilityRole="button" accessibilityLabel="칭찬 도장판 보기" onPress={() => router.push('/stamps')}>
        <Card style={s.stampCard}>
          <View style={{ flex: 1 }}>
            <Text style={s.stampTitle}>칭찬 도장 {stamps.length}개</Text>
            <Text style={s.stampSub}>
              {todayRec?.drink === 'none' ? '오늘 도장 받았어요' : '오늘 ‘안 마심’을 기록하면 1개 더'}
            </Text>
          </View>
          <View style={s.stampRow}>
            {stamps.slice(-3).map((st) => (
              <View key={st.date} style={{ marginLeft: -12 }}>
                <StampMark size={40} tilt={tiltFor(st.no)} />
              </View>
            ))}
          </View>
        </Card>
      </Pressable>

      {/* 술 당길 때 */}
      <Pressable accessibilityRole="button" onPress={() => router.push('/craving')} style={({ pressed }) => [pressed && { opacity: 0.9 }]}>
        <Card tone="violet" style={s.sos}>
          <View style={{ flex: 1 }}>
            <Text style={s.sosTitle}>술 당길 때</Text>
            <Text style={s.sosSub}>1분만 같이 숨 고르고, 거절 멘트 챙겨가요</Text>
          </View>
          <View style={s.sosGo}>
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.violet} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
              <Path d="M9 5l7 7-7 7" />
            </Svg>
          </View>
        </Card>
      </Pressable>

      {/* 숫자 */}
      <View style={s.grid}>
        <Stat label="아낀 술값" value={won(st.savedMoney)} accent />
        <Stat label="안 마신 소주" value={`${bottles(st.savedBottles)}병`} />
        <Stat label="지금까지 쉰 날" value={`${st.totalRestDays}일`} />
        <Stat label="최고 연속" value={`${st.bestStreak}일`} />
      </View>
      <T variant="small" style={{ marginTop: 8, marginHorizontal: 4 }}>
        주 {bottles(settings.weeklyBottles)}병 · 1회 {won(settings.costPerSession)} 기준으로 계산한 추정치예요.
      </T>

      {/* 이번 주 */}
      <Card style={{ marginTop: 16 }}>
        <View style={s.cardHead}>
          <T variant="h2">이번 주</T>
          <Pressable accessibilityRole="link" onPress={() => router.push('/history')} hitSlop={10}>
            <Text style={s.more}>전체 기록 ›</Text>
          </Pressable>
        </View>
        <View style={{ marginTop: 14 }}>
          <WeekRow days={week} />
        </View>
      </Card>

      {/* 성장 단계 */}
      <Card style={{ marginTop: 16 }}>
        <T variant="h2">간 성장 단계</T>
        <T variant="small" style={{ marginTop: 2 }}>
          연속으로 쉰 날만큼 기운을 차려요. 다시 마셔도 혼나지 않아요.
        </T>
        <View style={{ marginTop: 12 }}>
          <GrowthStrip current={st.hangover ? null : st.level} />
        </View>
      </Card>

      <Pressable accessibilityRole="link" onPress={() => Linking.openURL('tel:15770199')} style={s.crisis}>
        <Text style={s.crisisText}>
          많이 힘든 날엔 <Text style={s.crisisLink}>정신건강위기상담 1577-0199</Text> (24시간)
        </Text>
      </Pressable>
    </Screen>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <View style={[s.stat, accent && { backgroundColor: colors.primary }]}>
      <Text style={[s.statLabel, accent && { color: 'rgba(255,255,255,0.85)' }]}>{label}</Text>
      <Text style={[s.statValue, accent && { color: colors.white }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 14, paddingBottom: 16 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 14px rgba(80, 40, 30, 0.08)',
  },
  hero: { alignItems: 'center', paddingTop: 16, paddingBottom: 22 },
  badgeRow: { flexDirection: 'row', marginBottom: 10 },
  shareBtn: { position: 'absolute', top: 14, right: 14, width: 40, height: 40, borderRadius: 20, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  badge: { backgroundColor: colors.primarySoft, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  badgeText: { fontFamily: fonts.bold, fontSize: 13, color: colors.primaryDark },
  countRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4, marginTop: 10 },
  count: { fontFamily: fonts.heavy, fontSize: 64, lineHeight: 72, color: colors.ink, letterSpacing: -2 },
  countUnit: { fontFamily: fonts.heavy, fontSize: 24, color: colors.ink },
  bubble: {
    marginTop: 18,
    backgroundColor: colors.sunSoft,
    borderRadius: 22,
    padding: 18,
    gap: 4,
  },
  bubbleTail: {
    position: 'absolute',
    top: -8,
    left: 40,
    width: 18,
    height: 18,
    backgroundColor: colors.sunSoft,
    transform: [{ rotate: '45deg' }],
    borderRadius: 3,
  },
  bubbleStrong: { fontFamily: fonts.heavy, fontSize: 18, lineHeight: 26, color: colors.ink },
  bubbleText: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 25, color: colors.ink },
  bubbleBy: { fontFamily: fonts.regular, fontSize: 12, color: '#9A7B3A', marginTop: 4 },
  ciCard: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16 },
  ciTitle: { fontFamily: fonts.heavy, fontSize: 18, color: colors.ink },
  ciSub: { fontFamily: fonts.regular, fontSize: 13.5, color: colors.sub, marginTop: 3 },
  doneCard: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16, paddingVertical: 16 },
  check: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  doneTitle: { fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  doneSub: { fontFamily: fonts.regular, fontSize: 13.5, color: colors.sub, marginTop: 2 },
  edit: { fontFamily: fonts.bold, fontSize: 13, color: colors.faint },
  yday: { alignSelf: 'flex-start', paddingVertical: 10, paddingHorizontal: 4 },
  ydayText: { fontFamily: fonts.bold, fontSize: 14, color: colors.sub },
  stampCard: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12, paddingVertical: 16 },
  stampTitle: { fontFamily: fonts.heavy, fontSize: 17, color: colors.ink },
  stampSub: { fontFamily: fonts.regular, fontSize: 13.5, color: colors.sub, marginTop: 3 },
  stampRow: { flexDirection: 'row', paddingLeft: 12 },
  sos: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 },
  sosTitle: { fontFamily: fonts.heavy, fontSize: 18, color: colors.white },
  sosSub: { fontFamily: fonts.regular, fontSize: 13.5, color: 'rgba(255,255,255,0.85)', marginTop: 3 },
  sosGo: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 16 },
  stat: {
    flexGrow: 1,
    flexBasis: '45%',
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 16,
    gap: 6,
    boxShadow: '0 6px 24px rgba(80, 40, 30, 0.07)',
  },
  statLabel: { fontFamily: fonts.bold, fontSize: 13, color: colors.sub },
  statValue: { fontFamily: fonts.heavy, fontSize: 22, color: colors.ink, letterSpacing: -0.5 },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  more: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.sub },
  crisis: { marginTop: 22, paddingVertical: 10, alignItems: 'center' },
  crisisText: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.sub, textAlign: 'center' },
  crisisLink: { textDecorationLine: 'underline', color: colors.ink, fontFamily: fonts.bold },
});
