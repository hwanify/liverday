import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { MoodFace } from '../components/MoodFace';
import { PenDay } from '../components/PenDay';
import { BackLink, Rule, Screen, StepButton, T } from '../components/ui';
import { fromKey, todayKey } from '../lib/date';
import { penCircle } from '../lib/handdrawn';
import { DRINK_LABEL, MOOD_LABEL } from '../lib/labels';
import { monthGrid } from '../lib/stats';
import { colors, fonts } from '../lib/theme';
import type { CheckIn } from '../lib/types';
import { useAppStore } from '../state/AppStore';

const DOW = ['월', '화', '수', '목', '금', '토', '일'];
const WEEK = ['일', '월', '화', '수', '목', '금', '토'];
const ym = (y: number, m: number) => `${y}-${String(m).padStart(2, '0')}`;

/** 기록: 월 달력 + 적은 날 목록. 마신 날도 그대로 남아 있다. */
export default function History() {
  const { loaded, data } = useAppStore();
  const today = todayKey();
  const [cur, setCur] = useState({ y: Number(today.slice(0, 4)), m: Number(today.slice(5, 7)) });

  if (!loaded) return <View style={{ flex: 1, backgroundColor: colors.paper }} />;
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
    <Screen>
      <BackLink />
      <T variant="title" style={{ marginTop: 10 }}>
        기록
      </T>

      <View style={s.monthBar}>
        <StepButton label="‹" accessibilityLabel="이전 달" disabled={!canPrev} onPress={() => move(-1)} />
        <Text style={s.month}>
          {cur.y}년 <Text style={s.monthNum}>{cur.m}</Text>월
        </Text>
        <StepButton label="›" accessibilityLabel="다음 달" disabled={!canNext} onPress={() => move(1)} />
      </View>

      <View style={s.cal}>
        <View style={s.calRow}>
          {DOW.map((d) => (
            <Text key={d} style={[s.dow, d === '일' && { color: colors.redText }]}>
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
                  <PenDay d={c} seed={c.day * 7 + cur.m} dot={!!rec} />
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <View style={s.legend}>
        <Legend kind="rest" label="간 쉬는 날" />
        <Legend kind="drink" label="마신 날" />
        <View style={s.legendItem}>
          <View style={s.dot} />
          <Text style={s.legendText}>적은 기록</Text>
        </View>
      </View>

      <Rule strong style={{ marginTop: 18 }} />
      <View style={s.sum}>
        <Sum label="쉰 날" value={restN} red />
        <Sum label="마신 날" value={drinkN} />
        <Sum label="적은 기록" value={records.length} />
      </View>
      <Rule strong />

      <View style={{ marginTop: 18 }}>
        {records.length === 0 ? (
          <T variant="sub">
            {`${cur.m}월엔 적은 기록이 없어요.\n안 적은 날도 간 쉬는 날로 세고 있어요.`}
          </T>
        ) : (
          records.map((r, i) => <RecordRow key={r.date} r={r} first={i === 0} />)
        )}
      </View>

      <T variant="small" style={{ marginTop: 22 }}>
        날짜를 누르면 그날 기록을 적거나 고칠 수 있어요.{'\n'}마신 날도 지우지 않고 남겨둬요. 그날도 같이 버틴 기록이니까.
      </T>
    </Screen>
  );
}

function RecordRow({ r, first }: { r: CheckIn; first: boolean }) {
  const d = fromKey(r.date);
  const rest = r.drink === 'none';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/checkin', params: { date: r.date } })}
      style={({ pressed }) => [s.rec, !first && s.recLine, pressed && { opacity: 0.7 }]}
    >
      <View style={s.recDate}>
        <Text style={s.recDay}>{d.getDate()}</Text>
        <Text style={[s.recDow, d.getDay() === 0 && { color: colors.redText }]}>{WEEK[d.getDay()]}</Text>
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <View style={s.recHead}>
          <Text style={[s.recDrink, rest ? { color: colors.redText } : null]}>
            {rest ? '간 쉬는 날' : `${DRINK_LABEL[r.drink]} · 해장 모드`}
          </Text>
          {r.mood ? (
            <View style={s.recMood}>
              <MoodFace mood={r.mood} color={colors.sub} size={18} />
              <Text style={s.recMoodText}>{MOOD_LABEL[r.mood]}</Text>
            </View>
          ) : null}
        </View>
        {r.memo ? <Text style={s.recMemo}>{r.memo}</Text> : null}
      </View>
    </Pressable>
  );
}

function Legend({ kind, label }: { kind: 'rest' | 'drink'; label: string }) {
  return (
    <View style={s.legendItem}>
      <Svg width={22} height={18} viewBox="0 0 44 36">
        <Path
          d={penCircle(22, 18, 17, 14, kind === 'rest' ? 3 : 5)}
          fill="none"
          stroke={kind === 'rest' ? colors.red : colors.ink}
          strokeWidth={3.4}
          strokeLinecap="round"
          strokeDasharray={kind === 'drink' ? '5 6' : undefined}
        />
      </Svg>
      <Text style={s.legendText}>{label}</Text>
    </View>
  );
}

function Sum({ label, value, red }: { label: string; value: number; red?: boolean }) {
  return (
    <View style={s.sumItem}>
      <Text style={s.sumLabel}>{label}</Text>
      <Text style={[s.sumValue, red && { color: colors.redBig }]}>
        {value}
        <Text style={s.sumUnit}>{label === '적은 기록' ? '개' : '일'}</Text>
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  monthBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 },
  month: { fontFamily: fonts.bold, fontSize: 17, color: colors.ink },
  monthNum: { fontFamily: fonts.num, fontSize: 30, color: colors.redBig },
  cal: { marginTop: 14, backgroundColor: colors.page, paddingVertical: 10, paddingHorizontal: 4 },
  calRow: { flexDirection: 'row' },
  dow: { flex: 1, textAlign: 'center', fontFamily: fonts.bold, fontSize: 12, color: colors.sub, paddingVertical: 6 },
  cell: { flex: 1, alignItems: 'center', paddingVertical: 2 },
  legend: { flexDirection: 'row', gap: 16, marginTop: 12, flexWrap: 'wrap' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendText: { fontFamily: fonts.regular, fontSize: 12, color: colors.sub },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.ink, marginHorizontal: 4 },
  sum: { flexDirection: 'row', paddingVertical: 12 },
  sumItem: { flex: 1, gap: 2 },
  sumLabel: { fontFamily: fonts.regular, fontSize: 13, color: colors.sub },
  sumValue: { fontFamily: fonts.num, fontSize: 34, lineHeight: 38, color: colors.ink },
  sumUnit: { fontFamily: fonts.bold, fontSize: 15 },
  rec: { flexDirection: 'row', gap: 14, paddingVertical: 14 },
  recLine: { borderTopWidth: 1, borderColor: colors.line },
  recDate: { width: 34, alignItems: 'center' },
  recDay: { fontFamily: fonts.num, fontSize: 28, lineHeight: 30, color: colors.ink },
  recDow: { fontFamily: fonts.bold, fontSize: 12, color: colors.sub },
  recHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  recDrink: { fontFamily: fonts.bold, fontSize: 15, color: colors.ink },
  recMood: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  recMoodText: { fontFamily: fonts.regular, fontSize: 12, color: colors.sub },
  recMemo: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.ink },
});
