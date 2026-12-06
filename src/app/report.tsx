import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AreaChart, BarChart } from '../components/charts';
import { LiverArt } from '../components/Liver';
import { Lock } from '../components/Lock';
import { BackLink, Button, Card, Screen, StepButton, T } from '../components/ui';
import { ProGate } from '../features/pro/ProProvider';
import { todayKey } from '../lib/date';
import { won } from '../lib/format';
import { DOW_LABELS, drinkByWeekday, monthReport, MonthReport } from '../lib/report';
import { colors, fonts } from '../lib/theme';
import { useAppStore } from '../state/AppStore';

const md = (d: string) => `${Number(d.slice(5, 7))}월 ${Number(d.slice(8))}일`;

/** 월간 리포트. 한 달 요약은 무료, 그래프 3개는 Pro */
export default function Report() {
  const { loaded, data } = useAppStore();
  const today = todayKey();
  const [cur, setCur] = useState({ y: Number(today.slice(0, 4)), m: Number(today.slice(5, 7)) });

  if (!loaded) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  if (!data.settings) return <Redirect href="/onboarding" />;
  const settings = data.settings;

  const key = `${cur.y}-${String(cur.m).padStart(2, '0')}`;
  const canPrev = key > settings.startDate.slice(0, 7);
  const canNext = key < today.slice(0, 7);
  const move = (n: number) => {
    const d = new Date(cur.y, cur.m - 1 + n, 1);
    setCur({ y: d.getFullYear(), m: d.getMonth() + 1 });
  };

  const r = monthReport(settings, data.checkins, data.urges, cur.y, cur.m, today);
  const dow = drinkByWeekday(settings, data.checkins, today);

  return (
    <Screen>
      <BackLink title="월간 리포트" />

      <View style={s.monthBar}>
        <StepButton label="‹" accessibilityLabel="이전 달" disabled={!canPrev} onPress={() => move(-1)} />
        <Text style={s.month}>
          {cur.y}년 {cur.m}월
        </Text>
        <StepButton label="›" accessibilityLabel="다음 달" disabled={!canNext} onPress={() => move(1)} />
      </View>

      <Card style={s.hero}>
        <View style={{ flex: 1 }}>
          <Text style={s.heroLabel}>{key === today.slice(0, 7) ? '이번 달' : `${cur.m}월`} 간 쉬는 날</Text>
          <Text style={s.heroValue}>
            {r.rest}
            <Text style={s.heroUnit}>일</Text>
            <Text style={s.heroOf}> / {r.counted}일</Text>
          </Text>
          <Text style={s.heroSub}>
            마신 날 {r.drink}일 · 아낀 돈 {won(r.money)}
          </Text>
          {r.prevRest != null ? <Text style={s.heroPrev}>지난달은 {r.prevRest}일 쉬었어요</Text> : null}
        </View>
        <LiverArt mood={r.counted && r.rest / r.counted >= 0.8 ? 4 : r.counted && r.rest / r.counted >= 0.5 ? 2 : 1} size={92} />
      </Card>

      <ProGate fallback={<Locked r={r} />}>
        <Charts r={r} dow={dow} />
      </ProGate>

      <T variant="small" style={{ marginTop: 16, textAlign: 'center' }}>
        기록이 없는 날은 쉰 날로 세요. 아낀 돈은 내가 정한 기준으로 낸 추정치예요.
      </T>
    </Screen>
  );
}

function WeekChart({ r, initial = null }: { r: MonthReport; initial?: number | null }) {
  return (
    <BarChart
      bars={r.weeks.map((w) => ({
        key: w.from,
        label: w.label,
        value: w.rest,
        readout: w.total ? `${w.label} (${md(w.from)}~${md(w.to)}) · 쉰 날 ${w.rest}일 / ${w.total}일` : `${w.label} · 아직 기록 전`,
      }))}
      max={7}
      color={colors.primary}
      initial={initial}
      hint="막대를 누르면 그 주를 자세히 보여줘요"
    />
  );
}

function Charts({ r, dow }: { r: MonthReport; dow: number[] }) {
  const days = new Date(r.year, r.month, 0).getDate();
  const totalDrinks = dow.reduce((a, b) => a + b, 0);
  const top = totalDrinks ? dow.indexOf(Math.max(...dow)) : -1;
  const guide = top < 0 ? null : top === 4 ? 'friday-night' : top >= 5 ? 'day-drinking' : 'night-before';
  const guideName = guide === 'friday-night' ? '금요일 밤 루틴' : guide === 'day-drinking' ? '주말 낮술 약속' : '회식 전날 준비';

  return (
    <View>
      <Card style={s.block}>
        <Text style={s.h}>주별 쉰 날</Text>
        <WeekChart r={r} />
      </Card>

      <Card style={s.block}>
        <Text style={s.h}>아낀 돈이 쌓인 모양</Text>
        {r.days.length ? (
          <AreaChart
            points={r.days.map((d) => ({ x: d.day - 1, y: d.saved, readout: `${md(d.date)}까지 ${won(d.saved)}${d.drink ? ' · 이날은 해장 모드' : ''}` }))}
            xMax={days - 1}
            color={colors.primary}
            xLabels={['1일', `${Math.ceil(days / 2)}일`, `${days}일`]}
            hint="선을 누르면 그날까지 아낀 돈을 보여줘요"
          />
        ) : (
          <T variant="sub">이 달은 기록 범위 밖이에요.</T>
        )}
      </Card>

      <Card style={s.block}>
        <Text style={s.h}>요일별 마신 날 · 지금까지</Text>
        <BarChart
          bars={DOW_LABELS.map((l, i) => ({ key: l, label: l, value: dow[i], readout: `${l}요일에 마신 날 ${dow[i]}일` }))}
          max={Math.max(3, ...dow)}
          color={colors.violet}
          hint={top < 0 ? '아직 마신 날이 없어요. 이대로만 가자!' : `${DOW_LABELS[top]}요일에 가장 많이 마셨어요`}
        />
        {guide ? (
          <Pressable accessibilityRole="link" onPress={() => router.push(`/guide/${guide}`)} style={s.tip}>
            <Text style={s.tipText}>
              {DOW_LABELS[top]}요일이 고비라면 <Text style={s.tipLink}>‘{guideName}’ 가이드 ›</Text>
            </Text>
          </Pressable>
        ) : null}
      </Card>

      <View style={s.mini}>
        <Mini label="이달 최고 연속" value={`${r.bestRun}일`} />
        <Mini label="당길 때 버틴 1분" value={`${r.urges}번`} />
        <Mini label="많이 마신 날" value={`${r.heavy}일`} />
      </View>
    </View>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <Card style={s.miniCard}>
      <Text style={s.miniLabel}>{label}</Text>
      <Text style={s.miniValue}>{value}</Text>
    </Card>
  );
}

function Locked({ r }: { r: MonthReport }) {
  return (
    <View style={{ marginTop: 12 }}>
      <View style={s.preview} pointerEvents="none">
        <Card>
          <Text style={s.h}>주별 쉰 날</Text>
          <WeekChart r={r} />
        </Card>
      </View>
      <Card tone="dark" style={s.gate}>
        <View style={s.gateRow}>
          <Lock size={16} color={colors.sun} />
          <Text style={s.gateKicker}>Pro 리포트</Text>
        </View>
        <Text style={s.gateTitle}>
          주별 쉰 날, 아낀 돈 그래프,{'\n'}내가 약한 요일까지
        </Text>
        <Text style={s.gateSub}>약한 요일에 맞는 가이드도 골라줘요 · 7일 무료 체험</Text>
        <Button title="Pro 알아보기" onPress={() => router.push('/paywall?from=report')} style={{ marginTop: 14 }} />
      </Card>
    </View>
  );
}

const s = StyleSheet.create({
  monthBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  month: { fontFamily: fonts.heavy, fontSize: 18, color: colors.ink },
  hero: { flexDirection: 'row', alignItems: 'center', marginTop: 14 },
  heroLabel: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.sub },
  heroValue: { fontFamily: fonts.heavy, fontSize: 44, color: colors.ink, letterSpacing: -1 },
  heroUnit: { fontSize: 20 },
  heroOf: { fontFamily: fonts.bold, fontSize: 16, color: colors.faint, letterSpacing: 0 },
  heroSub: { fontFamily: fonts.bold, fontSize: 14, color: colors.ink, marginTop: 2 },
  heroPrev: { fontFamily: fonts.regular, fontSize: 13, color: colors.sub, marginTop: 4 },
  block: { marginTop: 12 },
  h: { fontFamily: fonts.heavy, fontSize: 16.5, color: colors.ink, marginBottom: 6 },
  tip: { marginTop: 14, backgroundColor: colors.violetBg, borderRadius: 14, padding: 12 },
  tipText: { fontFamily: fonts.regular, fontSize: 13.5, color: colors.ink },
  tipLink: { fontFamily: fonts.bold, color: colors.violet },
  mini: { flexDirection: 'row', gap: 8, marginTop: 12 },
  miniCard: { flex: 1, padding: 14 },
  miniLabel: { fontFamily: fonts.bold, fontSize: 12, color: colors.sub },
  miniValue: { fontFamily: fonts.heavy, fontSize: 20, color: colors.ink, marginTop: 4 },
  preview: { opacity: 0.4, maxHeight: 214, overflow: 'hidden' },
  gate: { marginTop: 8, gap: 6 },
  gateRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  gateKicker: { fontFamily: fonts.bold, fontSize: 13, color: colors.sun },
  gateTitle: { fontFamily: fonts.heavy, fontSize: 19, lineHeight: 27, color: colors.white },
  gateSub: { fontFamily: fonts.regular, fontSize: 13.5, color: 'rgba(255,255,255,0.7)' },
});
