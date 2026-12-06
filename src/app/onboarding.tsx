import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Liver } from '../components/Liver';
import { SpeechBubble } from '../components/SpeechBubble';
import { Button, Card, Chip, RoundButton, Screen, T } from '../components/ui';
import { addDays, diffDays, formatKorean, todayKey } from '../lib/date';
import { bottles, digitsOnly } from '../lib/format';
import { colors, radius } from '../lib/theme';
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
        <SpeechBubble
          text={editing ? '설정 바꾸러 왔구나!' : '안녕, 나 네 간이야.'}
          sub={editing ? '숫자는 언제든 고쳐도 돼.' : '요즘 좀 피곤했어. 우리 같이 좀 쉬어볼래?'}
        />
        <Liver mood={editing ? 2 : 0} size={170} />
      </View>

      <Card style={s.card}>
        <T variant="h2">언제부터 셀까요?</T>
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
          <RoundButton label="‹" onPress={() => setStartDate(addDays(startDate, -1))} />
          <Text style={s.stepValue}>{formatKorean(startDate)}</Text>
          <RoundButton
            label="›"
            disabled={daysAgo <= 0}
            onPress={() => setStartDate(addDays(startDate, 1))}
          />
        </View>
      </Card>

      <Card style={s.card}>
        <T variant="h2">일주일에 소주 몇 병 정도?</T>
        <T variant="sub">요즘 평균이요. 맥주·와인은 대충 소주로 바꿔서 적어도 돼요.</T>
        <View style={s.stepper}>
          <RoundButton
            label="−"
            disabled={weekly <= 0.5}
            onPress={() => setWeekly(Math.max(0.5, weekly - 0.5))}
          />
          <Text style={s.bigValue}>
            {bottles(weekly)}
            <Text style={s.unit}>병</Text>
          </Text>
          <RoundButton label="+" disabled={weekly >= 30} onPress={() => setWeekly(Math.min(30, weekly + 0.5))} />
        </View>
        <View style={s.chips}>
          {BOTTLE_PRESETS.map((b) => (
            <Chip key={b} label={`${b}병`} selected={weekly === b} onPress={() => setWeekly(b)} />
          ))}
        </View>
      </Card>

      <Card style={s.card}>
        <T variant="h2">한 번 마실 때 얼마 쓰나요?</T>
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
      </Card>

      <Button
        title={editing ? '저장하기' : '간이랑 같이 시작하기'}
        onPress={submit}
        disabled={!valid || saving}
        style={{ marginTop: 22 }}
      />
      <T variant="small" style={{ textAlign: 'center', marginTop: 12 }}>
        모든 기록은 이 기기에만 저장돼요. 서버로 보내지 않아요.
      </T>
    </Screen>
  );
}

const s = StyleSheet.create({
  back: { paddingTop: 14, paddingBottom: 4, alignSelf: 'flex-start' },
  backText: { fontSize: 15, color: colors.sub, fontWeight: '600' },
  hero: { alignItems: 'center', paddingTop: 18, paddingBottom: 6 },
  card: { marginTop: 14, gap: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    gap: 8,
  },
  stepValue: { flex: 1, textAlign: 'center', fontSize: 16, fontWeight: '700', color: colors.text },
  bigValue: { flex: 1, textAlign: 'center', fontSize: 34, fontWeight: '800', color: colors.text },
  unit: { fontSize: 18, fontWeight: '700' },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    backgroundColor: colors.bg,
  },
  input: {
    flex: 1,
    minWidth: 0,
    width: '100%',
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
    paddingVertical: 12,
    textAlign: 'right',
  },
  inputUnit: { fontSize: 18, fontWeight: '700', color: colors.sub, marginLeft: 6 },
});
