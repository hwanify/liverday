import { router } from 'expo-router';
import { ReactNode, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Liver, LiverMood } from '../components/Liver';
import { BackLink, Button, Card, Chip, Screen, StepButton, T } from '../components/ui';
import { addDays, diffDays, formatKorean, todayKey } from '../lib/date';
import { bottles, digitsOnly, won } from '../lib/format';
import { pendingMilestones } from '../lib/milestones';
import { BOTTLES_PER_SESSION, computeStats } from '../lib/stats';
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
const STEPS = 5;

export default function Onboarding() {
  const { data, saveSettings, markCelebrated } = useAppStore();
  const editing = !!data.settings;
  const today = todayKey();

  const [step, setStep] = useState(0);
  const [startDate, setStartDate] = useState(data.settings?.startDate ?? today);
  const [weekly, setWeekly] = useState(data.settings?.weeklyBottles ?? 3);
  const [cost, setCost] = useState(data.settings?.costPerSession ?? 30000);
  const [saving, setSaving] = useState(false);

  const daysAgo = diffDays(startDate, today);
  const valid = daysAgo >= 0 && weekly > 0 && cost >= 0 && cost <= MAX_COST;

  const perDay = (cost * Math.min(7, weekly / BOTTLES_PER_SESSION)) / 7;
  const month = Math.round((perDay * 30) / 1000) * 1000;
  const year = Math.round((perDay * 365) / 10000) * 10000;

  async function submit() {
    if (!valid || saving) return;
    setSaving(true);
    const next = { startDate, weeklyBottles: weekly, costPerSession: cost };
    await saveSettings(next);
    // 시작일을 예전으로 잡아 이미 지난 마일스톤은 조용히 넘어간다
    const st = computeStats({ ...next, updatedAt: '' }, data.checkins);
    await markCelebrated(pendingMilestones(st, data.celebrated).keys);
    router.replace(editing ? '/' : '/paywall?from=onboarding');
  }

  const dateField = (
    <>
      <View style={s.chips}>
        {DATE_PRESETS.map((p) => (
          <Chip key={p.label} label={p.label} selected={daysAgo === -p.days} onPress={() => setStartDate(addDays(today, p.days))} />
        ))}
      </View>
      <View style={s.stepper}>
        <StepButton label="‹" accessibilityLabel="하루 전으로" onPress={() => setStartDate(addDays(startDate, -1))} />
        <Text style={s.stepValue}>{formatKorean(startDate)}</Text>
        <StepButton label="›" accessibilityLabel="하루 뒤로" disabled={daysAgo <= 0} onPress={() => setStartDate(addDays(startDate, 1))} />
      </View>
    </>
  );

  const bottleField = (
    <>
      <View style={s.stepper}>
        <StepButton label="−" accessibilityLabel="0.5병 줄이기" disabled={weekly <= 0.5} onPress={() => setWeekly(Math.max(0.5, weekly - 0.5))} />
        <Text style={s.bigValue}>
          {bottles(weekly)}
          <Text style={s.unit}> 병</Text>
        </Text>
        <StepButton label="+" accessibilityLabel="0.5병 늘리기" disabled={weekly >= 30} onPress={() => setWeekly(Math.min(30, weekly + 0.5))} />
      </View>
      <View style={s.chips}>
        {BOTTLE_PRESETS.map((b) => (
          <Chip key={b} label={`${b}병`} selected={weekly === b} onPress={() => setWeekly(b)} />
        ))}
      </View>
    </>
  );

  const costField = (
    <>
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
    </>
  );

  // 설정 고치기: 한 화면에 모두
  if (editing) {
    return (
      <Screen>
        <BackLink title="내 기준 고치기" />
        <Q title="언제부터 셀까요?" sub="간 쉬는 날을 세기 시작한 날이에요.">
          {dateField}
        </Q>
        <Q title="일주일에 소주 몇 병 정도?" sub="맥주·와인은 대충 소주로 바꿔서 적어도 돼요.">
          {bottleField}
        </Q>
        <Q title="한 번 마실 때 얼마 쓰나요?" sub="안주, 2차, 택시비까지 대충 다 합쳐서요.">
          {costField}
        </Q>
        <Button title="저장하기" onPress={submit} disabled={!valid || saving} style={{ marginTop: 18 }} />
      </Screen>
    );
  }

  // 처음: 한 단계씩
  const liverMood: LiverMood = step === 0 ? 0 : step === 4 ? 3 : 1;
  const next = () => setStep((n) => Math.min(STEPS - 1, n + 1));

  return (
    <Screen>
      <View style={s.topBar}>
        {step > 0 ? <BackLink onPress={() => setStep(step - 1)} /> : <View style={{ height: 52 }} />}
        <View style={s.progress}>
          <View style={[s.progressFill, { width: `${((step + 1) / STEPS) * 100}%` }]} />
        </View>
      </View>

      <View style={s.center}>
        <Liver mood={liverMood} size={step === 0 ? 200 : 140} />
      </View>

      {step === 0 ? (
        <View>
          <T variant="display" style={s.centerText}>
            {'안녕, 나 네 간이야.'}
          </T>
          <T variant="sub" style={[s.centerText, { marginTop: 8 }]}>
            {'요즘 좀 피곤했어.\n우리 같이 좀 쉬어볼래?'}
          </T>
          <Card tone="soft" style={{ marginTop: 22, gap: 8 }}>
            <Point text="술 안 마신 날마다 내가 기운을 차려요" />
            <Point text="마신 날도 괜찮아요. 혼내지 않아요" />
            <Point text="아낀 술값이 쌓이는 걸 같이 봐요" />
          </Card>
          <Button title="좋아, 같이 해보자" onPress={next} style={{ marginTop: 22 }} />
        </View>
      ) : null}

      {step === 1 ? (
        <StepBody title="언제부터 셀까요?" sub="간 쉬는 날을 세기 시작한 날이에요." onNext={next}>
          {dateField}
        </StepBody>
      ) : null}
      {step === 2 ? (
        <StepBody title="일주일에 소주 몇 병 정도?" sub="요즘 평균이요. 맥주·와인은 대충 소주로 바꿔도 돼요." onNext={next}>
          {bottleField}
        </StepBody>
      ) : null}
      {step === 3 ? (
        <StepBody title="한 번 마실 때 얼마 쓰나요?" sub="안주, 2차, 택시비까지 대충 다 합쳐서요." onNext={next} disabled={!valid}>
          {costField}
        </StepBody>
      ) : null}

      {step === 4 ? (
        <View>
          <T variant="display" style={s.centerText}>
            우리가 같이 쉬면
          </T>
          <View style={s.plan}>
            <Card style={s.planCard}>
              <Text style={s.planLabel}>한 달이면</Text>
              <Text style={s.planValue} numberOfLines={1}>
                {manwon(month)}
              </Text>
            </Card>
            <Card style={[s.planCard, { backgroundColor: colors.primary }]}>
              <Text style={[s.planLabel, { color: 'rgba(255,255,255,0.85)' }]}>1년이면</Text>
              <Text style={[s.planValue, { color: colors.white }]} numberOfLines={1}>
                {manwon(year)}
              </Text>
            </Card>
          </View>
          <T variant="sub" style={[s.centerText, { marginTop: 14 }]}>
            {`1년에 소주 ${bottles(weekly * 52)}병을 안 마시는 셈이에요.\n아낀 돈은 메인 화면에 매일 쌓여요.`}
          </T>
          <Button title="간이랑 같이 시작하기" onPress={submit} disabled={!valid || saving} style={{ marginTop: 24 }} />
          <T variant="small" style={[s.centerText, { marginTop: 12 }]}>
            모든 기록은 이 기기에만 저장돼요. 서버로 보내지 않아요.
          </T>
        </View>
      ) : null}
    </Screen>
  );
}

/** 34만원처럼 크게 읽히게 */
function manwon(n: number) {
  if (n < 10000) return won(n);
  return `${Math.round(n / 10000).toLocaleString('ko-KR')}만원`;
}

function Point({ text }: { text: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary }} />
      <Text style={{ fontFamily: fonts.bold, fontSize: 15, color: colors.ink, flex: 1 }}>{text}</Text>
    </View>
  );
}

function Q({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <Card style={{ marginTop: 14 }}>
      <T variant="h2">{title}</T>
      <T variant="sub">{sub}</T>
      {children}
    </Card>
  );
}

function StepBody({ title, sub, children, onNext, disabled }: { title: string; sub: string; children: ReactNode; onNext: () => void; disabled?: boolean }) {
  return (
    <View>
      <T variant="display" style={s.centerText}>
        {title}
      </T>
      <T variant="sub" style={[s.centerText, { marginTop: 6 }]}>
        {sub}
      </T>
      <Card style={{ marginTop: 20 }}>{children}</Card>
      <Button title="다음" onPress={onNext} disabled={disabled} style={{ marginTop: 22 }} />
    </View>
  );
}

const s = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 56 },
  progress: { flex: 1, height: 8, borderRadius: 4, backgroundColor: 'rgba(31,27,45,0.08)', overflow: 'hidden' },
  progressFill: { height: 8, borderRadius: 4, backgroundColor: colors.primary },
  center: { alignItems: 'center', marginTop: 10, marginBottom: 12 },
  centerText: { textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14, gap: 8 },
  stepValue: { flex: 1, textAlign: 'center', fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  bigValue: { flex: 1, textAlign: 'center', fontFamily: fonts.heavy, fontSize: 40, lineHeight: 48, color: colors.ink },
  unit: { fontFamily: fonts.bold, fontSize: 18 },
  inputRow: { flexDirection: 'row', alignItems: 'center', marginTop: 14, backgroundColor: colors.bg, borderRadius: 16, paddingHorizontal: 16 },
  input: {
    flex: 1,
    minWidth: 0,
    width: '100%',
    fontFamily: fonts.heavy,
    fontSize: 30,
    color: colors.ink,
    paddingVertical: 12,
    textAlign: 'right',
    outlineWidth: 0,
  },
  inputUnit: { fontFamily: fonts.bold, fontSize: 18, color: colors.ink, marginLeft: 6 },
  plan: { flexDirection: 'row', gap: 10, marginTop: 18 },
  planCard: { flex: 1, gap: 6, paddingVertical: 22 },
  planLabel: { fontFamily: fonts.bold, fontSize: 14, color: colors.sub },
  planValue: { fontFamily: fonts.heavy, fontSize: 30, color: colors.ink, letterSpacing: -0.6 },
});
