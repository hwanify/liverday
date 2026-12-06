import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DayDot } from '../../components/DayDot';
import { MoodFace } from '../../components/MoodFace';
import { Card, Screen, StepButton, T } from '../../components/ui';
import { fromKey, todayKey } from '../../lib/date';
import { DRINK_LABEL, MOOD_LABEL } from '../../lib/labels';
import { monthGrid } from '../../lib/stats';
import { colors, fonts } from '../../lib/theme';
import type { CheckIn } from '../../lib/types';
import { useAppStore } from '../../state/AppStore';

const DOW = ['월', '화', '수', '목', '금', '토', '일'];
const WEEK = ['일', '월', '화', '수', '목', '금', '토'];
const ym = (y: number, m: number) => `${y}-${String(m).padStart(2, '0')}`;

/** 기록: 월 달력 + 적은 날 목록. 마신 날도 그대로 남아 있다. */
export default function History() {
  const { loaded, data } = useAppStore();
  const today = todayKey();
  const [cur, setCur] = useState({ y: Number(today.slice(0, 4)), m: Number(today.slice(5, 7)) });

  if (!loaded) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  if (!data.settings) return <Redirect href="/onboarding" />;

  const settings = data.settings;
  const key = ym(cur.y, cur.m);
  const canPrev = key > settings.startDate.slice(0, 7);
  const canNext = key < today.slice(0, 7);
  const move = (n: number) => {
    const d = new Date(cur.y, cur.m - 1 + n, 1);
    setCur({ y: d.getFullYear(), m: d.getMonth() + 1 });
  };

  const cells = monthGrid(settings, data.checkins, cur.y, cur.m, today);
  const restN = cells.filter((c) => c?.status === 'rest').length;
  const drinkN = cells.filter((c) => c?.status === 'drink').length;
  const records = Object.values(data.checkins)
    .filter((c) => c.date.startsWith(key) && c.date >= settings.startDate && c.date <= today)
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  const rows: (typeof cells)[] = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  const last = rows[rows.length - 1];
  while (last.length < 7) last.push(null);

  return (
    <Screen bottom={false}>
      <View style={s.head}>
        <T variant="title">기록</T>
        <Pressable accessibilityRole="button" onPress={() => router.push('/report')} style={s.reportBtn}>
          <Text style={s.reportText}>월간 리포트 ›</Text>
        </Pressable>
      </View>

      <View style={s.sum}>
        <Sum label="쉰 날" value={restN} color={colors.primary} bg={colors.primarySoft} />
        <Sum label="마신 날" value={drinkN} color={colors.violet} bg={colors.violetSoft} />
        <Sum label="적은 기록" value={records.length} color={colors.ink} bg={colors.card} unit="개" />
      </View>

      <Card style={{ marginTop: 14, paddingHorizontal: 10 }}>
        <View style={s.monthBar}>
          <StepButton label="‹" accessibilityLabel="이전 달" disabled={!canPrev} onPress={() => move(-1)} />
          <Text style={s.month}>
            {cur.y}년 {cur.m}월
          </Text>
          <StepButton label="›" accessibilityLabel="다음 달" disabled={!canNext} onPress={() => move(1)} />
        </View>
        <View style={s.calRow}>
          {DOW.map((d) => (
            <Text key={d} style={[s.dow, d === '일' && { color: colors.primaryDark }]}>
              {d}
            </Text>
          ))}
        </View>
        {rows.map((row, ri) => (
          <View key={ri} style={s.calRow}>
            {row.map((c, ci) => {
              if (!c) return <View key={ci} style={s.cell} />;
              const tappable = c.status === 'rest' || c.status === 'drink';
              const rec = data.checkins[c.date];
              return (
                <Pressable
                  key={c.date}
                  style={s.cell}
                  disabled={!tappable}
                  accessibilityRole="button"
                  accessibilityLabel={`${cur.m}월 ${c.day}일 ${c.status === 'drink' ? '마신 날' : c.status === 'rest' ? '간 쉬는 날' : ''}${rec ? ', 기록 있음' : ''}`}
                  onPress={() => router.push({ pathname: '/checkin', params: { date: c.date } })}
                >
                  <DayDot d={c} size={38} dot={!!rec} />
                </Pressable>
              );
            })}
          </View>
        ))}
        <View style={s.legend}>
          <Legend color={colors.primary} label="간 쉬는 날" />
          <Legend color={colors.violetSoft} label="마신 날" />
          <View style={s.legendItem}>
            <View style={s.mini} />
            <Text style={s.legendText}>적은 기록</Text>
          </View>
        </View>
      </Card>

      <T variant="h2" style={{ marginTop: 22, marginBottom: 10, marginLeft: 4 }}>
        {cur.m}월 기록
      </T>
      {records.length === 0 ? (
        <Card>
          <T variant="sub">{`아직 적은 기록이 없어요.\n안 적은 날도 간 쉬는 날로 세고 있어요.`}</T>
        </Card>
      ) : (
        <View style={{ gap: 10 }}>
          {records.map((r) => (
            <RecordRow key={r.date} r={r} />
          ))}
        </View>
      )}

      <T variant="small" style={{ marginTop: 16, marginHorizontal: 4 }}>
        날짜를 누르면 그날 기록을 적거나 고칠 수 있어요. 마신 날도 지우지 않고 남겨둬요. 그날도 같이 버틴 기록이니까.
      </T>
    </Screen>
  );
}

function RecordRow({ r }: { r: CheckIn }) {
  const d = fromKey(r.date);
  const rest = r.drink === 'none';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/checkin', params: { date: r.date } })}
      style={({ pressed }) => [pressed && { opacity: 0.8 }]}
    >
      <Card style={s.rec}>
        <View style={[s.recDate, { backgroundColor: rest ? colors.primarySoft : colors.violetSoft }]}>
          <Text style={[s.recDay, { color: rest ? colors.primaryDark : colors.violet }]}>{d.getDate()}</Text>
          <Text style={[s.recDow, { color: rest ? colors.primaryDark : colors.violet }]}>{WEEK[d.getDay()]}</Text>
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <View style={s.recHead}>
            <Text style={s.recDrink}>{rest ? '간 쉬는 날' : `${DRINK_LABEL[r.drink]} · 해장 모드`}</Text>
            {r.mood ? (
              <View style={s.recMood}>
                <MoodFace mood={r.mood} color={colors.sub} size={18} />
                <Text style={s.recMoodText}>{MOOD_LABEL[r.mood]}</Text>
              </View>
            ) : null}
          </View>
          {r.memo ? <Text style={s.recMemo}>{r.memo}</Text> : null}
        </View>
      </Card>
    </Pressable>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={s.legendItem}>
      <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: color }} />
      <Text style={s.legendText}>{label}</Text>
    </View>
  );
}

function Sum({ label, value, color, bg, unit = '일' }: { label: string; value: number; color: string; bg: string; unit?: string }) {
  return (
    <View style={[s.sumItem, { backgroundColor: bg }]}>
      <Text style={[s.sumValue, { color }]}>
        {value}
        <Text style={s.sumUnit}>{unit}</Text>
      </Text>
      <Text style={s.sumLabel}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 18 },
  reportBtn: { backgroundColor: colors.card, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, boxShadow: '0 4px 14px rgba(80, 40, 30, 0.08)' },
  reportText: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.ink },
  sum: { flexDirection: 'row', gap: 10, marginTop: 14 },
  sumItem: { flex: 1, borderRadius: 20, paddingVertical: 14, paddingHorizontal: 14, gap: 2 },
  sumValue: { fontFamily: fonts.heavy, fontSize: 28, letterSpacing: -0.5 },
  sumUnit: { fontFamily: fonts.bold, fontSize: 15 },
  sumLabel: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.sub },
  monthBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 6, marginBottom: 8 },
  month: { fontFamily: fonts.heavy, fontSize: 18, color: colors.ink },
  calRow: { flexDirection: 'row' },
  dow: { flex: 1, textAlign: 'center', fontFamily: fonts.bold, fontSize: 12, color: colors.faint, paddingVertical: 8 },
  cell: { flex: 1, alignItems: 'center', paddingVertical: 3 },
  legend: { flexDirection: 'row', gap: 14, marginTop: 12, paddingHorizontal: 8, flexWrap: 'wrap' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendText: { fontFamily: fonts.regular, fontSize: 12, color: colors.sub },
  mini: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.sub, marginHorizontal: 3 },
  rec: { flexDirection: 'row', gap: 14, alignItems: 'flex-start', padding: 16 },
  recDate: { width: 48, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  recDay: { fontFamily: fonts.heavy, fontSize: 19, lineHeight: 22 },
  recDow: { fontFamily: fonts.bold, fontSize: 11.5 },
  recHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  recDrink: { fontFamily: fonts.bold, fontSize: 15.5, color: colors.ink },
  recMood: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  recMoodText: { fontFamily: fonts.regular, fontSize: 12, color: colors.sub },
  recMemo: { fontFamily: fonts.regular, fontSize: 14.5, lineHeight: 21, color: colors.sub },
});
