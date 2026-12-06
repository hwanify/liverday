import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { ReactNode, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Liver, LiverMood } from '../components/Liver';
import { MoodFace } from '../components/MoodFace';
import { BackLink, Button, Rule, Screen, T } from '../components/ui';
import { addDays, DateKey, formatKorean, fromKey, isValidKey, todayKey } from '../lib/date';
import { DRINK_OPTIONS, MOOD_OPTIONS } from '../lib/labels';
import { afterCheckInLine, HANGOVER_MAIN } from '../lib/lines';
import { colors, fonts, radius } from '../lib/theme';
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

  if (!loaded) return <View style={{ flex: 1, backgroundColor: colors.paper }} />;
  if (!data.settings) return <Redirect href="/onboarding" />;

  const today = todayKey();
  const start = data.settings.startDate;
  const fromParam =
    typeof param === 'string' && isValidKey(param) && param <= today && param >= start ? param : today;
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

function Form({
  date,
  today,
  existing,
  tabs,
}: {
  date: DateKey;
  today: DateKey;
  existing?: CheckIn;
  tabs: ReactNode;
}) {
  const { stats, upsertCheckIn } = useAppStore();
  const [drink, setDrink] = useState<DrinkLevel | null>(existing?.drink ?? null);
  const [mood, setMood] = useState<Mood | null>(existing?.mood ?? null);
  const [memo, setMemo] = useState(existing?.memo ?? '');
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState<DrinkLevel | null>(null);
  const [focus, setFocus] = useState(false);

  if (done) return <Done drink={done} date={date} />;

  const title = date === today ? '오늘 어땠어?' : date === addDays(today, -1) ? '어제 어땠어?' : '이날 어땠어?';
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
          <Text style={s.date}>{formatKorean(date)}</Text>
          <T variant="display" style={{ marginTop: 4 }}>
            {title}
          </T>
          <T variant="sub" style={{ marginTop: 6 }}>
            {existing ? '이미 적은 날이에요. 고쳐서 다시 저장해도 돼요.' : '솔직하게 적어도 아무도 안 혼내요.'}
          </T>
        </View>
        <View style={{ marginRight: -14 }}>
          <Liver mood={hero} size={130} />
        </View>
      </View>

      <Rule strong style={{ marginTop: 14 }} />
      <View style={s.section}>
        <Text style={s.q}>
          <Text style={s.qNo}>1 </Text>술은?
        </Text>
        <View style={s.drinkRow}>
          {DRINK_OPTIONS.map((o) => {
            const on = drink === o.value;
            return (
              <Pressable
                key={o.value}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${o.label}, ${o.sub}`}
                onPress={() => setDrink(o.value)}
                style={({ pressed }) => [s.drink, on && s.drinkOn, pressed && !on && { opacity: 0.7 }]}
              >
                <Text style={[s.drinkLabel, on && { color: colors.white }]}>{o.label}</Text>
                <Text style={[s.drinkSub, on && { color: colors.white, opacity: 0.85 }]}>{o.sub}</Text>
              </Pressable>
            );
          })}
        </View>
        {drink && drink !== 'none' ? (
          <Text style={s.drinkNote}>마신 날도 지우지 않고 남겨요. 지금까지 쉰 날은 그대로예요.</Text>
        ) : null}
      </View>

      <Rule />
      <View style={s.section}>
        <Text style={s.q}>
          <Text style={s.qNo}>2 </Text>기분은?
        </Text>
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
                <MoodFace mood={o.value} color={on ? colors.redBig : colors.sub} size={30} />
                <Text style={[s.moodLabel, on && s.moodLabelOn]} numberOfLines={1}>
                  {o.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {mood === 'bad' ? (
          <Pressable accessibilityRole="link" onPress={() => Linking.openURL('tel:15770199')} style={s.help}>
            <Text style={s.helpText}>
              많이 힘들면 혼자 버티지 말아요.{'\n'}
              <Text style={s.helpLink}>정신건강위기상담 1577-0199</Text> (24시간)
            </Text>
          </Pressable>
        ) : null}
      </View>

      <Rule />
      <View style={s.section}>
        <Text style={s.q}>
          <Text style={s.qNo}>3 </Text>한 줄 메모 <Text style={s.optional}>(안 써도 돼요)</Text>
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
      </View>
      <Rule strong />

      <Button
        title={existing ? '고쳐서 저장하기' : '기록하기'}
        onPress={save}
        disabled={!drink || saving}
        style={{ marginTop: 22 }}
      />
      <T variant="small" style={{ marginTop: 12 }}>
        안 적은 날은 간 쉬는 날로 세요. 마신 날만 꼭 적어줘도 돼요.
      </T>
    </View>
  );
}

function Done({ drink, date }: { drink: DrinkLevel; date: DateKey }) {
  const { stats } = useAppStore();
  if (!stats) return null;
  const rest = drink === 'none';
  const zero = stats.streak === 0;
  const mood: LiverMood = rest ? (stats.level >= 2 ? stats.level : 2) : 'hangover';

  return (
    <View style={{ paddingTop: 10 }}>
      <View style={s.stampRow}>
        <View style={s.stamp}>
          <Text style={s.stampText}>기록 완료</Text>
        </View>
        <Text style={s.date}>{formatKorean(date)}</Text>
      </View>

      <View style={s.doneTop}>
        <View style={{ flex: 1 }}>
          {rest && !zero ? (
            <>
              <Text style={s.doneLabel}>간 쉬는 날</Text>
              <View style={s.numRow}>
                <Text style={s.bigNum}>{stats.streak}</Text>
                <Text style={s.numUnit}>일째</Text>
              </View>
            </>
          ) : (
            <>
              <Text style={s.doneLabel}>{rest ? '지금까지 같이 쉰 날' : '해장 모드'}</Text>
              {rest ? (
                <View style={s.numRow}>
                  <Text style={s.bigNum}>{stats.totalRestDays}</Text>
                  <Text style={s.numUnit}>일</Text>
                </View>
              ) : (
                <T variant="display" style={{ marginTop: 6 }}>
                  {HANGOVER_MAIN}
                </T>
              )}
            </>
          )}
        </View>
        <View style={{ marginRight: -14, marginTop: 8 }}>
          <Liver mood={mood} size={140} />
        </View>
      </View>

      <Rule strong style={{ marginTop: 14 }} />
      <Text style={s.doneLine}>{afterCheckInLine(date, drink)}</Text>
      <Text style={s.by}>간이 하는 말</Text>

      {!rest ? (
        <View style={{ marginTop: 18 }}>
          <Rule />
          <Ledger label="지금까지 같이 쉰 날" value={`${stats.totalRestDays}일`} />
          <Rule />
          <Ledger label="최고 연속" value={`${stats.bestStreak}일`} />
          <Rule />
          <T variant="small" style={{ marginTop: 8 }}>
            {zero ? '지난 날은 그대로 있어요. 내일부터 다시 1일째.' : `지난 날은 그대로 있어요. 오늘로 다시 ${stats.streak}일째.`}
          </T>
        </View>
      ) : null}

      <Button title="홈으로" onPress={() => router.dismissTo('/')} style={{ marginTop: 26 }} />
      <Button title="기록 달력 보기" variant="outline" onPress={() => router.replace('/history')} style={{ marginTop: 10 }} />
    </View>
  );
}

function Ledger({ label, value }: { label: string; value: string }) {
  return (
    <View style={s.row}>
      <Text style={s.rowLabel}>{label}</Text>
      <Text style={s.rowValue}>{value}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  tabs: { flexDirection: 'row', marginTop: 10, borderWidth: 1.5, borderColor: colors.ink, borderRadius: radius.sm, overflow: 'hidden' },
  tab: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  tabOn: { backgroundColor: colors.ink },
  tabText: { fontFamily: fonts.bold, fontSize: 15, color: colors.ink },
  tabTextOn: { color: colors.white },
  tabSub: { fontFamily: fonts.regular, fontSize: 13 },
  hero: { flexDirection: 'row', alignItems: 'flex-end', paddingTop: 18 },
  date: { fontFamily: fonts.bold, fontSize: 13, color: colors.sub },
  section: { paddingVertical: 18, gap: 4 },
  q: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 26, color: colors.ink },
  qNo: { fontFamily: fonts.num, fontSize: 20, color: colors.redBig },
  optional: { fontFamily: fonts.regular, fontSize: 13, color: colors.faint },
  drinkRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  drink: {
    flex: 1,
    minHeight: 72,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.ink,
    paddingHorizontal: 10,
    paddingVertical: 12,
    justifyContent: 'space-between',
  },
  drinkOn: { backgroundColor: colors.ink },
  drinkLabel: { fontFamily: fonts.heavy, fontSize: 18, color: colors.ink },
  drinkSub: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 16, color: colors.sub, marginTop: 4 },
  drinkNote: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.sub, marginTop: 10 },
  moodRow: { flexDirection: 'row', gap: 4, marginTop: 12 },
  mood: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  moodOn: { borderColor: colors.ink },
  moodLabel: { fontFamily: fonts.regular, fontSize: 12, color: colors.sub },
  moodLabelOn: { fontFamily: fonts.bold, color: colors.ink },
  help: { marginTop: 12, paddingVertical: 10, paddingHorizontal: 12, borderLeftWidth: 3, borderColor: colors.red },
  helpText: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.ink },
  helpLink: { fontFamily: fonts.bold, textDecorationLine: 'underline' },
  memo: {
    marginTop: 10,
    minHeight: 96,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.sm,
    padding: 12,
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 24,
    color: colors.ink,
    backgroundColor: colors.page,
  },
  memoFocus: { borderColor: colors.ink, outlineWidth: 0 },
  count: { alignSelf: 'flex-end', fontFamily: fonts.regular, fontSize: 12, color: colors.faint, marginTop: 4 },
  stampRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  stamp: {
    borderWidth: 2,
    borderColor: colors.red,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    transform: [{ rotate: '-4deg' }],
  },
  stampText: { fontFamily: fonts.heavy, fontSize: 13, color: colors.redText, letterSpacing: 1 },
  doneTop: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 16 },
  doneLabel: { fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  numRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  bigNum: {
    fontFamily: fonts.num,
    fontSize: 120,
    lineHeight: 110,
    color: colors.redBig,
    letterSpacing: -2,
    marginLeft: -3,
    includeFontPadding: false,
  },
  numUnit: { fontFamily: fonts.heavy, fontSize: 22, color: colors.ink, paddingBottom: 10 },
  doneLine: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 27, color: colors.ink, marginTop: 14 },
  by: { fontFamily: fonts.regular, fontSize: 12, color: colors.sub, marginTop: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingVertical: 12 },
  rowLabel: { fontFamily: fonts.regular, fontSize: 15, color: colors.ink },
  rowValue: { fontFamily: fonts.bold, fontSize: 19, color: colors.ink, fontVariant: ['tabular-nums'] },
});
