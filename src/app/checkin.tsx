import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { ReactNode, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Liver, LiverMood } from '../components/Liver';
import { MoodFace } from '../components/MoodFace';
import { BackLink, Button, Card, Screen, T } from '../components/ui';
import { addDays, DateKey, formatKorean, fromKey, isValidKey, todayKey } from '../lib/date';
import { DRINK_OPTIONS, MOOD_OPTIONS } from '../lib/labels';
import { afterCheckInLine, HANGOVER_MAIN } from '../lib/lines';
import { collectStamps } from '../lib/stamps';
import { StampMark, tiltFor } from '../components/StampMark';
import { colors, fonts } from '../lib/theme';
import type { CheckIn, DrinkLevel, Mood } from '../lib/types';
import { useAppStore } from '../state/AppStore';

const MEMO_MAX = 200;

const short = (k: DateKey) => {
  const d = fromKey(k);
  return `${d.getMonth() + 1}.${d.getDate()}`;
};

/** 하루 체크인. ?date=YYYY-MM-DD 로 지난 날도 적을 수 있다. */
export default function CheckInScreen() {
  const { date: param } = useLocalSearchParams<{ date?: string }>();
  const { loaded, data } = useAppStore();
  const [picked, setPicked] = useState<DateKey | null>(null);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  if (!data.settings) return <Redirect href="/onboarding" />;

  const today = todayKey();
  const start = data.settings.startDate;
  const fromParam = typeof param === 'string' && isValidKey(param) && param <= today && param >= start ? param : today;
  const date = picked ?? fromParam;
  const yesterday = addDays(today, -1);
  const showTabs = yesterday >= start && (date === today || date === yesterday);
  const tabs = showTabs ? (
    <View style={s.tabs} accessibilityRole="tablist">
      {[
        { k: today, label: '오늘' },
        { k: yesterday, label: '어제' },
      ].map((t) => {
        const on = t.k === date;
        return (
          <Pressable
            key={t.k}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => setPicked(t.k)}
            style={[s.tab, on && s.tabOn]}
          >
            <Text style={[s.tabText, on && s.tabTextOn]}>
              {t.label} <Text style={s.tabSub}>{short(t.k)}</Text>
            </Text>
          </Pressable>
        );
      })}
    </View>
  ) : null;

  return (
    <Screen>
      <BackLink />
      <Form key={date} date={date} today={today} existing={data.checkins[date]} tabs={tabs} />
    </Screen>
  );
}

function Form({ date, today, existing, tabs }: { date: DateKey; today: DateKey; existing?: CheckIn; tabs: ReactNode }) {
  const { stats, upsertCheckIn } = useAppStore();
  const [drink, setDrink] = useState<DrinkLevel | null>(existing?.drink ?? null);
  const [mood, setMood] = useState<Mood | null>(existing?.mood ?? null);
  const [memo, setMemo] = useState(existing?.memo ?? '');
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState<DrinkLevel | null>(null);
  const [focus, setFocus] = useState(false);

  if (done) return <Done drink={done} date={date} />;

  const title = date === today ? '오늘 어땠어요?' : date === addDays(today, -1) ? '어제 어땠어요?' : '이날 어땠어요?';
  const idle: LiverMood = stats?.hangover ? 'hangover' : (stats?.level ?? 0);
  const hero: LiverMood = drink === null ? idle : drink === 'none' ? 3 : 'hangover';

  async function save() {
    if (!drink || saving) return;
    setSaving(true);
    const m = memo.trim();
    await upsertCheckIn({ date, drink, mood: mood ?? undefined, memo: m ? m : undefined });
    setDone(drink);
  }

  return (
    <View>
      {tabs}
      <View style={s.hero}>
        <View style={{ flex: 1 }}>
          <T variant="label">{formatKorean(date)}</T>
          <T variant="display" style={{ marginTop: 4 }}>
            {title}
          </T>
          <T variant="sub" style={{ marginTop: 4 }}>
            {existing ? '이미 적은 날이에요. 고쳐도 돼요.' : '솔직하게 적어도 아무도 안 혼내요.'}
          </T>
        </View>
        <Liver mood={hero} size={118} />
      </View>

      <Card style={s.block}>
        <Text style={s.q}>술은?</Text>
        <View style={s.drinkRow}>
          {DRINK_OPTIONS.map((o) => {
            const on = drink === o.value;
            const rest = o.value === 'none';
            return (
              <Pressable
                key={o.value}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${o.label}, ${o.sub}`}
                onPress={() => setDrink(o.value)}
                style={({ pressed }) => [
                  s.drink,
                  on && { backgroundColor: rest ? colors.primary : colors.violet, borderColor: 'transparent' },
                  pressed && !on && { opacity: 0.7 },
                ]}
              >
                <Text style={[s.drinkLabel, on && { color: colors.white }]}>{o.label}</Text>
                <Text style={[s.drinkSub, on && { color: 'rgba(255,255,255,0.88)' }]}>{o.sub}</Text>
              </Pressable>
            );
          })}
        </View>
        {drink && drink !== 'none' ? <Text style={s.note}>마신 날도 지우지 않고 남겨요. 지금까지 쉰 날은 그대로예요.</Text> : null}
      </Card>

      <Card style={s.block}>
        <Text style={s.q}>기분은?</Text>
        <View style={s.moodRow}>
          {MOOD_OPTIONS.map((o) => {
            const on = mood === o.value;
            return (
              <Pressable
                key={o.value}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                accessibilityLabel={o.label}
                onPress={() => setMood(on ? null : o.value)}
                style={[s.mood, on && s.moodOn]}
              >
                <MoodFace mood={o.value} color={on ? colors.primary : colors.faint} size={32} />
                <Text style={[s.moodLabel, on && s.moodLabelOn]} numberOfLines={1}>
                  {o.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {mood === 'bad' ? (
          <View style={s.help}>
            <Text style={s.helpText}>많이 힘들면 혼자 버티지 말아요.</Text>
            <Pressable accessibilityRole="link" onPress={() => Linking.openURL('tel:15770199')}>
              <Text style={s.helpLink}>정신건강위기상담 1577-0199 (24시간)</Text>
            </Pressable>
            <Pressable accessibilityRole="link" onPress={() => router.push('/help')}>
              <Text style={s.helpMore}>도움 받을 곳 더 보기 ›</Text>
            </Pressable>
          </View>
        ) : null}
      </Card>

      <Card style={s.block}>
        <Text style={s.q}>
          한 줄 메모 <Text style={s.optional}>· 안 써도 돼요</Text>
        </Text>
        <TextInput
          value={memo}
          onChangeText={(t) => setMemo(t.slice(0, MEMO_MAX))}
          multiline
          maxLength={MEMO_MAX}
          placeholder="회식 썰, 오늘 버틴 방법, 아무거나"
          placeholderTextColor={colors.faint}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          style={[s.memo, focus && s.memoFocus]}
          accessibilityLabel="메모"
          textAlignVertical="top"
        />
        <Text style={s.count}>
          {memo.length}/{MEMO_MAX}
        </Text>
      </Card>

      <Button title={existing ? '고쳐서 저장하기' : '기록하기'} onPress={save} disabled={!drink || saving} style={{ marginTop: 18 }} />
      <T variant="small" style={{ marginTop: 10, textAlign: 'center' }}>
        안 적은 날은 간 쉬는 날로 세요. 마신 날만 꼭 적어줘도 돼요.
      </T>
    </View>
  );
}

function Done({ drink, date }: { drink: DrinkLevel; date: DateKey }) {
  const { stats, data } = useAppStore();
  if (!stats || !data.settings) return null;
  const stamp = drink === 'none' ? collectStamps(data.settings, data.checkins).find((x) => x.date === date) : undefined;
  const rest = drink === 'none';
  const zero = stats.streak === 0;
  const mood: LiverMood = rest ? (stats.level >= 2 ? stats.level : 2) : 'hangover';

  return (
    <View style={{ paddingTop: 8 }}>
      <Card style={s.doneCard}>
        <View style={[s.pill, !rest && { backgroundColor: colors.violetSoft }]}>
          <Text style={[s.pillText, !rest && { color: colors.violet }]}>{rest ? '기록 완료' : '해장 모드'}</Text>
        </View>
        <Liver mood={mood} size={180} />
        {rest ? (
          <>
            <View style={s.numRow}>
              <Text style={s.bigNum}>{zero ? stats.totalRestDays : stats.streak}</Text>
              <Text style={s.numUnit}>{zero ? '일' : '일째'}</Text>
            </View>
            <T variant="sub">{zero ? '지금까지 같이 쉰 날' : '연속 간 쉬는 날'}</T>
          </>
        ) : (
          <T variant="display" style={{ marginTop: 10, textAlign: 'center' }}>
            {HANGOVER_MAIN}
          </T>
        )}
        <View style={s.quote}>
          <Text style={s.quoteText}>{afterCheckInLine(date, drink)}</Text>
        </View>
        <T variant="small">{formatKorean(date)}</T>
      </Card>

      {stamp ? (
        <Pressable accessibilityRole="button" onPress={() => router.replace('/stamps')}>
          <Card style={s.stampCard}>
            <StampMark size={56} tilt={tiltFor(stamp.no)} />
            <View style={{ flex: 1 }}>
              <Text style={s.stampTitle}>칭찬 도장 {stamp.no}번째!</Text>
              <Text style={s.stampSub}>오늘 간 한마디도 도장판에 모였어요 ›</Text>
            </View>
          </Card>
        </Pressable>
      ) : null}
      {!rest ? (
        <View style={s.grid}>
          <View style={s.stat}>
            <Text style={s.statLabel}>지금까지 같이 쉰 날</Text>
            <Text style={s.statValue}>{stats.totalRestDays}일</Text>
          </View>
          <View style={s.stat}>
            <Text style={s.statLabel}>최고 연속</Text>
            <Text style={s.statValue}>{stats.bestStreak}일</Text>
          </View>
        </View>
      ) : null}
      {!rest ? (
        <T variant="small" style={{ marginTop: 10, textAlign: 'center' }}>
          {zero ? '지난 날은 그대로 있어요. 내일부터 다시 1일째.' : `지난 날은 그대로 있어요. 오늘로 다시 ${stats.streak}일째.`}
        </T>
      ) : null}

      <Button title="홈으로" onPress={() => router.dismissTo('/')} style={{ marginTop: 20 }} />
      {!rest ? (
        <Button title="‘다시 마신 다음 날’ 가이드 읽기" variant="soft" onPress={() => router.replace('/guide/day-after')} style={{ marginTop: 10 }} />
      ) : null}
      <Button title="기록 달력 보기" variant="outline" onPress={() => router.replace('/history')} style={{ marginTop: 10 }} />
    </View>
  );
}

const s = StyleSheet.create({
  tabs: { flexDirection: 'row', marginTop: 12, backgroundColor: 'rgba(31,27,45,0.06)', borderRadius: 16, padding: 4 },
  tab: { flex: 1, minHeight: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  tabOn: { backgroundColor: colors.card, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  tabText: { fontFamily: fonts.bold, fontSize: 15, color: colors.sub },
  tabTextOn: { color: colors.ink },
  tabSub: { fontFamily: fonts.regular, fontSize: 13 },
  hero: { flexDirection: 'row', alignItems: 'center', paddingTop: 18, paddingBottom: 6 },
  block: { marginTop: 14 },
  q: { fontFamily: fonts.heavy, fontSize: 18, color: colors.ink },
  optional: { fontFamily: fonts.regular, fontSize: 13, color: colors.faint },
  drinkRow: { flexDirection: 'row', gap: 8, marginTop: 14 },
  drink: {
    flex: 1,
    minHeight: 78,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.bg,
    paddingHorizontal: 12,
    paddingVertical: 14,
    justifyContent: 'space-between',
  },
  drinkLabel: { fontFamily: fonts.heavy, fontSize: 17, color: colors.ink },
  drinkSub: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 16, color: colors.sub, marginTop: 4 },
  note: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.violet, marginTop: 12 },
  moodRow: { flexDirection: 'row', gap: 4, marginTop: 12 },
  mood: { flex: 1, alignItems: 'center', gap: 6, paddingVertical: 10, borderRadius: 16 },
  moodOn: { backgroundColor: colors.primarySoft },
  moodLabel: { fontFamily: fonts.regular, fontSize: 12, color: colors.sub },
  moodLabelOn: { fontFamily: fonts.bold, color: colors.primaryDark },
  help: { marginTop: 12, padding: 14, borderRadius: 16, backgroundColor: colors.violetBg, gap: 4 },
  helpText: { fontFamily: fonts.regular, fontSize: 14, color: colors.ink },
  helpLink: { fontFamily: fonts.bold, fontSize: 15, color: colors.ink, textDecorationLine: 'underline' },
  helpMore: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.violet, marginTop: 2 },
  memo: {
    marginTop: 12,
    minHeight: 96,
    borderRadius: 16,
    padding: 14,
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 24,
    color: colors.ink,
    backgroundColor: colors.bg,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  memoFocus: { borderColor: colors.primary, outlineWidth: 0 },
  count: { alignSelf: 'flex-end', fontFamily: fonts.regular, fontSize: 12, color: colors.faint, marginTop: 6 },
  doneCard: { alignItems: 'center', paddingTop: 18, gap: 4 },
  pill: { backgroundColor: colors.mintSoft, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6, marginBottom: 6 },
  pillText: { fontFamily: fonts.bold, fontSize: 13, color: colors.mint },
  numRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4, marginTop: 6 },
  bigNum: { fontFamily: fonts.heavy, fontSize: 60, lineHeight: 68, color: colors.ink, letterSpacing: -2 },
  numUnit: { fontFamily: fonts.heavy, fontSize: 22, color: colors.ink },
  quote: { backgroundColor: colors.sunSoft, borderRadius: 18, paddingVertical: 14, paddingHorizontal: 16, marginTop: 14, marginBottom: 10, alignSelf: 'stretch' },
  quoteText: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 24, color: colors.ink, textAlign: 'center' },
  grid: { flexDirection: 'row', gap: 10, marginTop: 12 },
  stampCard: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 12 },
  stampTitle: { fontFamily: fonts.heavy, fontSize: 17, color: colors.ink },
  stampSub: { fontFamily: fonts.regular, fontSize: 13.5, color: colors.sub, marginTop: 2 },
  stat: { flex: 1, backgroundColor: colors.card, borderRadius: 20, padding: 16, gap: 4, boxShadow: '0 6px 24px rgba(80, 40, 30, 0.07)' },
  statLabel: { fontFamily: fonts.bold, fontSize: 13, color: colors.sub },
  statValue: { fontFamily: fonts.heavy, fontSize: 22, color: colors.ink },
});
