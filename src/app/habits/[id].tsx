import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import type { BuddyId } from '../../core/buddy';
import { NAME_MAX } from '../../core/habits';
import type { Habit } from '../../core/model';
import { addDays, DateKey, formatKorean } from '../../lib/date';
import { AmountField } from '../../features/habits/AmountField';
import { useStore } from '../../state/Store';
import { BUDDY_LIST } from '../../ui/buddy';
import { Btn } from '../../ui/Button';
import { Page } from '../../ui/Page';
import { Sheet } from '../../ui/Sheet';
import { FONT_CAP } from '../../ui/fontScale';
import { T } from '../../ui/T';
import { c, f } from '../../ui/tokens';

/** 습관 고치기: 이름 · 같이 하는 루파 · 하루 비용 · 시작한 날 · 쉬기(보관) */
export default function EditHabit() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { loaded, data } = useStore();
  const habit = data.habits.find((h) => h.id === id);
  if (!loaded) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  if (!habit) return <Redirect href="/me" />;
  return <Form key={habit.id} habit={habit} />;
}

/** 다 불러온 다음에 만들어야 처음 값이 채워진다 */
function Form({ habit }: { habit: Habit }) {
  const { today, stats, updateHabit, setArchived } = useStore();
  /** 작은 폰(아이폰 SE)에서도 스크롤 없이 한 화면에: 칸 사이를 조금 좁힌다 */
  const tight = useWindowDimensions().height < 700;
  const [name, setName] = useState(habit.name);
  const [perDay, setPerDay] = useState(habit.perDay);
  const [minutes, setMinutes] = useState(habit.minutes);
  const [start, setStart] = useState<DateKey>(habit.startDate);
  const [buddy, setBuddy] = useState<BuddyId>(habit.buddy);
  const [ask, setAsk] = useState(false);

  const unit = habit.minutes > 0 && habit.perDay === 0 ? 'time' : 'money';
  const back = () => (router.canGoBack() ? router.back() : router.replace('/me'));
  const starts: { label: string; key: DateKey }[] = [
    { label: '그대로', key: habit.startDate },
    { label: '오늘', key: today },
    { label: '어제', key: addDays(today, -1) },
    { label: '일주일 전', key: addDays(today, -7) },
    { label: '한 달 전', key: addDays(today, -30) },
  ].filter((o, i, all) => all.findIndex((x) => x.key === o.key) === i);

  async function save() {
    await updateHabit(habit.id, { name, buddy, perDay: unit === 'money' ? perDay : 0, minutes: unit === 'time' ? minutes : 0, startDate: start });
    back();
  }

  return (
    <Page onBack={back} bottom={<Btn title="저장" disabled={!name.trim()} onPress={save} />}>
      <View style={s.pad}>
        <TextInput maxFontSizeMultiplier={FONT_CAP} value={name} onChangeText={(t) => setName(t.slice(0, NAME_MAX))} style={s.input} accessibilityLabel="습관 이름" placeholder="이름" placeholderTextColor={c.mute} />

        <View style={s.buddies} accessibilityRole="radiogroup">
          {BUDDY_LIST.map((b) => {
            const on = b.id === buddy;
            return (
              <Pressable key={b.id} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={b.name} onPress={() => setBuddy(b.id)} style={s.buddy}>
                <Image source={b.hello} style={[s.art, !on && { opacity: 0.38 }]} accessibilityIgnoresInvertColors />
                <View style={[s.on, on && { backgroundColor: c.ink }]} />
              </Pressable>
            );
          })}
        </View>

        <View style={{ marginTop: tight ? 24 : 34 }}>
          <AmountField name={unit === 'time' ? '하루에 쓰던 시간' : '하루에 쓰던 돈'} unit={unit} value={unit === 'time' ? minutes : perDay} onChange={(n) => (unit === 'time' ? setMinutes(n) : setPerDay(n))} />
        </View>

        <T v="calloutStrong" color={c.ink2} style={{ marginTop: tight ? 22 : 30 }}>
          시작한 날
        </T>
        <T v="title2" style={{ marginTop: 6 }}>
          {formatKorean(start)}
        </T>
        <View style={s.starts} accessibilityRole="radiogroup">
          {starts.map((o) => {
            const on = o.key === start;
            return (
              <Pressable key={o.label} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => setStart(o.key)} hitSlop={4} style={s.start}>
                <T v="body" color={on ? c.ink : c.ink3} style={on ? { fontFamily: f.semibold } : null}>
                  {o.label}
                </T>
              </Pressable>
            );
          })}
        </View>
        {start !== habit.startDate ? (
          <T v="callout" color={c.ink2}>
            기록이 없는 지난 날은 참은 날로 다시 세요.
          </T>
        ) : null}

        <Pressable accessibilityRole="button" onPress={() => setAsk(true)} style={[s.archive, tight && { marginTop: 18 }]}>
          <T v="body" color={c.ink2} style={{ textDecorationLine: 'underline' }}>
            이 습관 쉬기
          </T>
        </Pressable>
      </View>

      <Sheet open={ask} onClose={() => setAsk(false)}>
        <T v="title2">{habit.name}, 쉴까요?</T>
        <T v="callout" color={c.ink2} style={{ marginTop: 6 }}>
          홈에서 빠지고 참은 {stats[habit.id]?.garlic ?? 0}일은 그대로 남아요. ‘나’에서 언제든 다시 시작해요.
        </T>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 22 }}>
          <Btn title="취소" kind="secondary" onPress={() => setAsk(false)} style={{ flex: 1 }} />
          <Btn
            title="쉬기"
            kind="dark"
            onPress={async () => {
              setAsk(false);
              await setArchived(habit.id, true);
              router.replace('/me');
            }}
            style={{ flex: 2 }}
          />
        </View>
      </Sheet>
    </Page>
  );
}

const s = StyleSheet.create({
  pad: { paddingHorizontal: 24 },
  input: {
    fontFamily: f.bold,
    fontSize: 26,
    height: 60,
    color: c.ink,
    padding: 0,
    borderBottomWidth: 1.5,
    borderBottomColor: c.ink,
    outlineStyle: 'none',
  } as object,
  buddies: { flexDirection: 'row', marginTop: 22, marginHorizontal: -8 },
  buddy: { flex: 1, alignItems: 'center' },
  art: { width: 76, height: 76 },
  on: { width: 20, height: 3, borderRadius: 2, marginTop: 4 },
  starts: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -10 },
  start: { height: 44, justifyContent: 'center', paddingHorizontal: 10 },
  archive: { marginTop: 26, height: 48, justifyContent: 'center', alignSelf: 'flex-start' },
});
