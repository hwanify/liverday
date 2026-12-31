import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import type { BuddyId } from '../../core/buddy';
import { NAME_MAX } from '../../core/habits';
import type { Habit } from '../../core/model';
import { addDays, DateKey, formatKorean } from '../../lib/date';
import { AmountField } from '../../features/habits/AmountField';
import { useStore } from '../../state/Store';
import { BUDDY_LIST } from '../../ui/buddy';
import { Btn } from '../../ui/Button';
import { Face } from '../../ui/Face';
import { Page } from '../../ui/Page';
import { Sheet } from '../../ui/Sheet';
import { T } from '../../ui/T';
import { c, f, r } from '../../ui/tokens';

/** 습관 고치기: 이름 · 같이 하는 루파 · 하루 비용 · 시작한 날 · 보관 */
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
    <Page onBack={back} title={habit.name} bottom={<Btn title="저장하기" disabled={!name.trim()} onPress={save} />}>
      <View style={s.pad}>
        <T v="captionStrong" color={c.ink3}>
          이름
        </T>
        <TextInput
          value={name}
          onChangeText={(t) => setName(t.slice(0, NAME_MAX))}
          style={s.input}
          accessibilityLabel="습관 이름"
          placeholder="이름"
          placeholderTextColor={c.mute}
        />

        <T v="captionStrong" color={c.ink3} style={{ marginTop: 24 }}>
          같이 하는 루파
        </T>
        <View style={s.buddies} accessibilityRole="radiogroup">
          {BUDDY_LIST.map((b) => {
            const on = b.id === buddy;
            return (
              <Pressable
                key={b.id}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={b.name}
                onPress={() => setBuddy(b.id)}
                style={[s.buddy, on && { borderColor: b.deep, backgroundColor: b.tint }]}
              >
                <Face buddy={b} size={48} />
                <T v="captionStrong" color={on ? b.ink : c.ink3} style={{ marginTop: 6 }}>
                  {b.name.split(' ')[0]}
                </T>
              </Pressable>
            );
          })}
        </View>

        <View style={{ marginTop: 24 }}>
          <AmountField
            kind={habit.kind}
            name={name || habit.name}
            unit={unit}
            value={unit === 'time' ? minutes : perDay}
            onChange={(n) => (unit === 'time' ? setMinutes(n) : setPerDay(n))}
            buddy={BUDDY_LIST.find((b) => b.id === buddy)}
          />
        </View>

        <T v="captionStrong" color={c.ink3} style={{ marginTop: 24 }}>
          시작한 날
        </T>
        <T v="title3" style={{ marginTop: 4 }}>
          {formatKorean(start)}
        </T>
        <View style={s.chips}>
          {starts.map((o) => {
            const on = o.key === start;
            return (
              <Pressable
                key={o.label}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                onPress={() => setStart(o.key)}
                style={[s.chip, on && { backgroundColor: c.ink }]}
              >
                <T v="captionStrong" color={on ? c.white : c.ink2}>
                  {o.label}
                </T>
              </Pressable>
            );
          })}
        </View>
        <T v="caption" color={c.ink3} style={{ marginTop: 8 }}>
          시작한 날을 바꾸면 기록 없는 지난 날은 참은 날로 다시 세요.
        </T>

        <Pressable accessibilityRole="button" onPress={() => setAsk(true)} style={s.archive}>
          <T v="calloutStrong" color={c.ink2}>
            이 습관 보관하기
          </T>
          <T v="caption" color={c.ink3} style={{ marginTop: 2 }}>
            홈에서 빠지고 기록은 남아요. 나중에 다시 시작할 수 있어요.
          </T>
        </Pressable>
      </View>

      <Sheet open={ask} onClose={() => setAsk(false)}>
        <T v="title2">{habit.name}, 보관할까요?</T>
        <T v="callout" color={c.ink2} style={{ marginTop: 6 }}>
          참은 {stats[habit.id]?.garlic ?? 0}일과 기록은 그대로 남아요.
        </T>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 22 }}>
          <Btn title="취소" kind="secondary" onPress={() => setAsk(false)} style={{ flex: 1 }} />
          <Btn
            title="보관하기"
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
  pad: { paddingHorizontal: 20, paddingTop: 12 },
  input: {
    fontFamily: f.semibold,
    fontSize: 20,
    color: c.ink,
    borderBottomWidth: 1.5,
    borderBottomColor: c.line,
    paddingVertical: 10,
    outlineStyle: 'none',
  } as object,
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  buddies: { flexDirection: 'row', gap: 8, marginTop: 10 },
  buddy: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: r.lg, borderWidth: 1.5, borderColor: c.line },
  chip: { height: 34, paddingHorizontal: 14, borderRadius: r.pill, backgroundColor: c.fill, justifyContent: 'center' },
  archive: { marginTop: 32, padding: 18, borderRadius: r.lg, backgroundColor: c.fill },
});
