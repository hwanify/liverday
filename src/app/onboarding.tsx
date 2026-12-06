import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Liver } from '../components/Liver';
import { Button, Chip, Rule, Screen, StepButton, T } from '../components/ui';
import { addDays, diffDays, formatKorean, todayKey } from '../lib/date';
import { bottles, digitsOnly } from '../lib/format';
import { colors, fonts } from '../lib/theme';
import { useAppStore } from '../state/AppStore';

const DATE_PRESETS = [
  { label: '오늘', days: 0 },
  { label: '어제', days: -1 },
  { label: '1주 전', days: -7 },
  { label: '한 달 전', days: -30 },
];
const BOTTLE_PRESETS = [1, 2, 3, 5, 7];
const COST_PRESETS = [20000, 30000, 50000, 100000];
const MAX_COST = 10_000_000;

export default function Onboarding() {
  const { data, saveSettings } = useAppStore();
  const editing = !!data.settings;
  const today = todayKey();

  const [startDate, setStartDate] = useState(data.settings?.startDate ?? today);
  const [weekly, setWeekly] = useState(data.settings?.weeklyBottles ?? 3);
  const [cost, setCost] = useState(data.settings?.costPerSession ?? 30000);
  const [saving, setSaving] = useState(false);

  const daysAgo = diffDays(startDate, today);
  const valid = daysAgo >= 0 && weekly > 0 && cost >= 0 && cost <= MAX_COST;

  async function submit() {
    if (!valid || saving) return;
    setSaving(true);
    await saveSettings({ startDate, weeklyBottles: weekly, costPerSession: cost });
    router.replace('/');
  }

  return (
    <Screen>
      {editing ? (
        <Pressable accessibilityRole="button" onPress={() => router.replace('/')} style={s.back} hitSlop={12}>
          <Text style={s.backText}>← 돌아가기</Text>
        </Pressable>
      ) : null}

      <View style={s.hero}>
        <View style={{ flex: 1 }}>
          <T variant="display">{editing ? '숫자 고치러\n왔구나' : '안녕,\n나 네 간이야.'}</T>
          <T variant="sub" style={{ marginTop: 8 }}>
            {editing ? '언제든 바꿔도 돼.' : '요즘 좀 피곤했어.\n우리 같이 좀 쉬어볼래?'}
          </T>
        </View>
        <View style={{ marginRight: -14 }}>
          <Liver mood={editing ? 2 : 0} size={150} />
        </View>
      </View>

      <Rule strong style={{ marginTop: 18 }} />
      <View style={s.section}>
        <Text style={s.q}>
          <Text style={s.qNo}>1 </Text>언제부터 셀까요?
        </Text>
        <T variant="sub">간 쉬는 날을 세기 시작한 날이에요.</T>
        <View style={s.chips}>
          {DATE_PRESETS.map((p) => (
            <Chip
              key={p.label}
              label={p.label}
              selected={daysAgo === -p.days}
              onPress={() => setStartDate(addDays(today, p.days))}
            />
          ))}
        </View>
        <View style={s.stepper}>
          <StepButton label="‹" accessibilityLabel="하루 전으로" onPress={() => setStartDate(addDays(startDate, -1))} />
          <Text style={s.stepValue}>{formatKorean(startDate)}</Text>
          <StepButton
            label="›"
            accessibilityLabel="하루 뒤로"
            disabled={daysAgo <= 0}
            onPress={() => setStartDate(addDays(startDate, 1))}
          />
        </View>
      </View>

      <Rule />
      <View style={s.section}>
        <Text style={s.q}>
          <Text style={s.qNo}>2 </Text>일주일에 소주 몇 병 정도?
        </Text>
        <T variant="sub">요즘 평균이요. 맥주·와인은 대충 소주로 바꿔서 적어도 돼요.</T>
        <View style={s.stepper}>
          <StepButton
            label="−"
            accessibilityLabel="0.5병 줄이기"
            disabled={weekly <= 0.5}
            onPress={() => setWeekly(Math.max(0.5, weekly - 0.5))}
          />
          <Text style={s.bigValue}>
            {bottles(weekly)}
            <Text style={s.unit}> 병</Text>
          </Text>
          <StepButton
            label="+"
            accessibilityLabel="0.5병 늘리기"
            disabled={weekly >= 30}
            onPress={() => setWeekly(Math.min(30, weekly + 0.5))}
          />
        </View>
        <View style={s.chips}>
          {BOTTLE_PRESETS.map((b) => (
            <Chip key={b} label={`${b}병`} selected={weekly === b} onPress={() => setWeekly(b)} />
          ))}
        </View>
      </View>

      <Rule />
      <View style={s.section}>
        <Text style={s.q}>
          <Text style={s.qNo}>3 </Text>한 번 마실 때 얼마 쓰나요?
        </Text>
        <T variant="sub">안주, 2차, 택시비까지 대충 다 합쳐서요.</T>
        <View style={s.inputRow}>
          <TextInput
            value={cost ? cost.toLocaleString('ko-KR') : ''}
            onChangeText={(t) => setCost(Math.min(MAX_COST, digitsOnly(t)))}
            keyboardType="number-pad"
            inputMode="numeric"
            placeholder="30,000"
            placeholderTextColor={colors.faint}
            style={s.input}
            accessibilityLabel="한 번 마실 때 쓰는 돈"
          />
          <Text style={s.inputUnit}>원</Text>
        </View>
        <View style={s.chips}>
          {COST_PRESETS.map((c) => (
            <Chip key={c} label={`${c / 10000}만원`} selected={cost === c} onPress={() => setCost(c)} />
          ))}
        </View>
      </View>
      <Rule strong />

      <Button
        title={editing ? '저장하기' : '간이랑 같이 시작하기'}
        onPress={submit}
        disabled={!valid || saving}
        style={{ marginTop: 22 }}
      />
      <T variant="small" style={{ marginTop: 12 }}>
        모든 기록은 이 기기에만 저장돼요. 서버로 보내지 않아요.
      </T>
    </Screen>
  );
}

const s = StyleSheet.create({
  back: { paddingTop: 14, paddingBottom: 4, alignSelf: 'flex-start' },
  backText: { fontFamily: fonts.bold, fontSize: 15, color: colors.sub },
  hero: { flexDirection: 'row', alignItems: 'flex-end', paddingTop: 22 },
  section: { paddingVertical: 18, gap: 4 },
  q: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 26, color: colors.ink },
  qNo: { fontFamily: fonts.num, fontSize: 20, color: colors.redBig },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, gap: 8 },
  stepValue: { flex: 1, textAlign: 'center', fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  bigValue: { flex: 1, textAlign: 'center', fontFamily: fonts.num, fontSize: 44, lineHeight: 48, color: colors.ink },
  unit: { fontFamily: fonts.bold, fontSize: 18 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    borderBottomWidth: 1.5,
    borderColor: colors.ink,
  },
  input: {
    flex: 1,
    minWidth: 0,
    width: '100%',
    fontFamily: fonts.num,
    fontSize: 36,
    color: colors.ink,
    paddingVertical: 6,
    textAlign: 'right',
  },
  inputUnit: { fontFamily: fonts.bold, fontSize: 18, color: colors.ink, marginLeft: 6 },
});
