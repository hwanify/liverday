import { Redirect, router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GrowthStrip } from '../components/GrowthStrip';
import { Liver } from '../components/Liver';
import { SpeechBubble } from '../components/SpeechBubble';
import { Card, Screen, T } from '../components/ui';
import { bottles, won } from '../lib/format';
import { dailyLine, HANGOVER_MAIN, hangoverLine } from '../lib/lines';
import { BOTTLES_PER_SESSION, LEVELS } from '../lib/stats';
import { colors } from '../lib/theme';
import { useAppStore } from '../state/AppStore';

const HERO_BG = ['#F3E9E6', '#FBE7E1', '#FFE6DF', '#FFE0D9', '#FFF1CF'];

export default function Home() {
  const { loaded, data, stats } = useAppStore();
  if (!loaded) return <Loading />;
  if (!data.settings || !stats) return <Redirect href="/onboarding" />;

  const st = stats;
  const settings = data.settings;
  const mood = st.hangover ? 'hangover' : st.level;
  const levelName = st.hangover ? '해장 모드' : LEVELS[st.level].name;
  const line = st.hangover ? HANGOVER_MAIN : dailyLine(st.today, st.level);
  const sub = st.hangover ? hangoverLine(st.today) : undefined;

  return (
    <Screen>
      <View style={s.header}>
        <Text style={s.logo}>간쉬는날</Text>
        <Pressable accessibilityRole="button" onPress={() => router.push('/onboarding')} hitSlop={12}>
          <Text style={s.link}>설정</Text>
        </Pressable>
      </View>

      <Card style={[s.hero, { backgroundColor: st.hangover ? '#EAF5FA' : HERO_BG[st.level] }]}>
        <SpeechBubble text={line} sub={sub} />
        <Liver mood={mood} size={210} />
        <View style={s.levelChip}>
          <Text style={s.levelChipText}>지금 간 상태 · {levelName}</Text>
        </View>
      </Card>

      <View style={s.streakBox}>
        {st.streak === 0 ? (
          <>
            <T variant="sub">지금까지 같이 쉰 날</T>
            <Text style={s.streakNum}>
              {st.totalRestDays}
              <Text style={s.streakUnit}>일</Text>
            </Text>
            <T variant="sub" style={{ textAlign: 'center' }}>
              연속 기록은 내일 다시 1일부터. 지난 날들은 그대로 남아 있어.
            </T>
          </>
        ) : (
          <>
            <T variant="sub">연속 간 쉬는 날</T>
            <Text style={s.streakNum}>
              {st.streak}
              <Text style={s.streakUnit}>일</Text>
            </Text>
            <T variant="sub" style={{ textAlign: 'center' }}>
              {st.hangover
                ? '다시 같이 쉬는 중. 지난 날들도 그대로 있어.'
                : st.nextLevel
                  ? `${st.nextLevel.daysLeft}일 더 쉬면 '${st.nextLevel.name}'이 돼요`
                  : '최고 단계! 매일매일 반짝이는 중'}
            </T>
          </>
        )}
      </View>

      <View style={s.grid}>
        <Stat label="아낀 술값" value={won(st.savedMoney)} />
        <Stat label="안 마신 소주" value={`${bottles(st.savedBottles)}병`} />
      </View>
      <View style={[s.grid, { marginTop: 10 }]}>
        <Stat label="누적 간 쉬는 날" value={`${st.totalRestDays}일`} />
        <Stat label="최고 연속" value={`${st.bestStreak}일`} />
      </View>
      <T variant="small" style={s.note}>
        주 {bottles(settings.weeklyBottles)}병 · 1회 {won(settings.costPerSession)} 기준 추정치예요.
        {'\n'}(한 번에 {BOTTLES_PER_SESSION}병 마신다고 보고 계산)
      </T>

      <Card style={{ marginTop: 18 }}>
        <T variant="h2" style={{ marginBottom: 10 }}>
          간 성장 단계
        </T>
        <GrowthStrip current={st.hangover ? null : st.level} />
        <T variant="small" style={{ marginTop: 10, textAlign: 'center' }}>
          연속으로 쉰 날만큼 간이 기운을 차려요. 다시 마셔도 혼나지 않아요.
        </T>
      </Card>

      <T variant="small" style={s.footer}>
        기록은 이 기기에만 저장돼요.
      </T>
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card style={s.stat}>
      <T variant="small">{label}</T>
      <Text style={s.statValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </Card>
  );
}

function Loading() {
  return (
    <View style={s.loading}>
      <Liver mood={2} size={120} />
    </View>
  );
}

const s = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 12,
  },
  logo: { fontSize: 20, fontWeight: '800', color: colors.primaryDark },
  link: { fontSize: 15, color: colors.sub, fontWeight: '600' },
  hero: { alignItems: 'center', paddingTop: 16, paddingBottom: 18 },
  levelChip: {
    marginTop: 4,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  levelChipText: { fontSize: 14, fontWeight: '700', color: colors.primaryDark },
  streakBox: { alignItems: 'center', marginTop: 20, marginBottom: 16 },
  streakNum: { fontSize: 64, fontWeight: '900', color: colors.text, lineHeight: 74 },
  streakUnit: { fontSize: 24, fontWeight: '700' },
  grid: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, paddingVertical: 14, paddingHorizontal: 14 },
  statValue: { fontSize: 22, fontWeight: '800', color: colors.text, marginTop: 4 },
  note: { marginTop: 10, textAlign: 'center' },
  footer: { marginTop: 20, textAlign: 'center' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
});
