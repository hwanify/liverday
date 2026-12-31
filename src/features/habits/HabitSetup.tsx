import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { duration, wonSay } from '../../core/format';
import { BuddyId, pickBuddies } from '../../core/buddy';
import { CUSTOM_PRESET, FREE_HABITS, HabitKind, NAME_MAX, presetOf, PRESETS } from '../../core/habits';
import { addDays, todayKey } from '../../lib/date';
import type { NewHabit } from '../../state/Store';
import { Btn } from '../../ui/Button';
import { BUDDY, Buddy, MAIN } from '../../ui/buddy';
import { Page } from '../../ui/Page';
import { Pick } from '../../ui/Pick';
import { FONT_CAP } from '../../ui/fontScale';
import { T } from '../../ui/T';
import { c, f } from '../../ui/tokens';
import { usePro } from '../pro/ProProvider';
import { AmountField } from './AmountField';

type Draft = { kind: HabitKind; name: string; perDay: number; minutes: number };

const STARTS = [
  { label: '오늘부터', days: 0 },
  { label: '어제부터', days: -1 },
  { label: '일주일 전부터', days: -7 },
  { label: '한 달 전부터', days: -30 },
];

/**
 * 습관 고르기 → 하루 비용 → 시작일 → (처음이면) 100일 계획.
 * existing: 이미 하고 있는 습관 종류 (다시 고를 수 없음), activeCount: 지금 진행 중인 습관 수,
 * taken: 지금 함께하는 루파들 (새 습관에는 덜 쓰는 친구부터 붙인다)
 */
export function HabitSetup({
  existing = [],
  activeCount = 0,
  taken = [],
  withPlan,
  onBackFirst,
  onDone,
}: {
  existing?: HabitKind[];
  activeCount?: number;
  taken?: BuddyId[];
  withPlan: boolean;
  onBackFirst?: () => void;
  onDone: (list: NewHabit[]) => Promise<void> | void;
}) {
  const { isPro } = usePro();
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<HabitKind[]>([]);
  const [customName, setCustomName] = useState('');
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [startDays, setStartDays] = useState(0);
  const [limitHit, setLimitHit] = useState(false);
  const [saving, setSaving] = useState(false);

  const room = isPro ? 99 : Math.max(0, FREE_HABITS - activeCount);
  const steps = withPlan ? 4 : 3;

  const toggle = (k: HabitKind) => {
    if (picked.includes(k)) {
      setPicked(picked.filter((x) => x !== k));
      setLimitHit(false);
      return;
    }
    if (picked.length >= room) {
      setLimitHit(true);
      return;
    }
    setPicked([...picked, k]);
    if (!drafts[k]) {
      const p = presetOf(k);
      setDrafts({ ...drafts, [k]: { kind: k, name: p.name, perDay: p.perDay, minutes: p.minutes } });
    }
  };

  const list: Draft[] = useMemo(
    () =>
      picked.map((k) => {
        const d = drafts[k] ?? { kind: k, name: presetOf(k).name, perDay: 0, minutes: 0 };
        return k === 'custom' ? { ...d, name: customName.trim() } : d;
      }),
    [picked, drafts, customName],
  );
  const setDraft = (k: HabitKind, patch: Partial<Draft>) => setDrafts({ ...drafts, [k]: { ...drafts[k], ...patch } });
  // 고른 순서대로 친구를 붙여서 보여 주고, 그대로 저장한다
  const buddies = useMemo(() => pickBuddies(taken, picked.length), [taken, picked.length]);
  const buddyFor = (k: HabitKind): Buddy => BUDDY[buddies[picked.indexOf(k)] ?? MAIN.id];

  const pickValid = picked.length > 0 && (!picked.includes('custom') || customName.trim().length > 0);
  const per100 = list.reduce((sum, d) => sum + d.perDay * 100, 0);
  const min100 = list.reduce((sum, d) => sum + d.minutes * 100, 0);

  const back = () => (step === 0 ? onBackFirst?.() : setStep(step - 1));

  async function finish() {
    if (saving) return;
    setSaving(true);
    const startDate = addDays(todayKey(), startDays);
    await onDone(list.map((d, i) => ({ ...d, startDate, buddy: buddies[i] })));
    setSaving(false);
  }

  const progress = (
    <View style={s.progress}>
      <View style={[s.progressFill, { width: `${((step + 1) / steps) * 100}%` }]} />
    </View>
  );

  if (step === 0) {
    return (
      <Page
        onBack={onBackFirst ? back : undefined}
        bottom={<Btn title="다음" disabled={!pickValid} onPress={() => setStep(1)} />}
      >
        {progress}
        <View style={s.pad}>
          <T v="title1">무엇을 참아 볼까요?</T>
          <View style={{ marginTop: 14 }}>
            {[...PRESETS, CUSTOM_PRESET].map((p) => {
              const on = picked.includes(p.kind);
              const name = p.kind === 'custom' ? '직접 적기' : p.name;
              return (
                <Pick
                  key={p.kind}
                  many
                  title={name}
                  label={on ? `${name}, ${buddyFor(p.kind).name}와 함께` : undefined}
                  note={p.kind !== 'custom' && existing.includes(p.kind) ? '하고 있어요' : undefined}
                  locked={p.kind !== 'custom' && existing.includes(p.kind)}
                  on={on}
                  // 고르면 같이 할 루파가 나타난다
                  art={<Image source={buddyFor(p.kind).hello} style={s.buddy} accessibilityIgnoresInvertColors />}
                  onPress={() => toggle(p.kind)}
                />
              );
            })}
          </View>
          {picked.includes('custom') ? (
            <TextInput maxFontSizeMultiplier={FONT_CAP}
              value={customName}
              onChangeText={(t) => setCustomName(t.slice(0, NAME_MAX))}
              placeholder="예: 커피, 늦잠"
              placeholderTextColor={c.mute}
              style={s.nameInput}
              accessibilityLabel="직접 만들 습관 이름"
              autoFocus
            />
          ) : null}
          {limitHit ? (
            <Pressable accessibilityRole="button" onPress={() => router.push('/paywall?from=habits')} style={s.limit}>
              <T v="body">
                무료는 {FREE_HABITS}개까지예요.{' '}
                <T v="bodyStrong" style={{ textDecorationLine: 'underline' }}>
                  Pro 알아보기
                </T>
              </T>
            </Pressable>
          ) : null}
        </View>
      </Page>
    );
  }

  if (step === 1) {
    return (
      <Page onBack={back} bottom={<Btn title="다음" onPress={() => setStep(2)} />}>
        {progress}
        <View style={s.pad}>
          <T v="title1">하루에 얼마나 썼어요?</T>
          <T v="body" color={c.ink2} style={{ marginTop: 4 }}>
            참은 날마다 이만큼 아낀 걸로 셀게요. 대충 적어도 돼요.
          </T>
          <View style={{ gap: 30, marginTop: 34 }}>
            {list.map((d) => {
              const unit = d.minutes > 0 && d.perDay === 0 ? 'time' : 'money';
              return (
                <AmountField
                  key={d.kind}
                  name={d.name}
                  unit={unit}
                  value={unit === 'time' ? d.minutes : d.perDay}
                  onChange={(n) => setDraft(d.kind, unit === 'time' ? { minutes: n } : { perDay: n })}
                />
              );
            })}
          </View>
        </View>
      </Page>
    );
  }

  if (step === 2) {
    const last = !withPlan;
    return (
      <Page
        onBack={back}
        bottom={<Btn title={last ? '추가하기' : '다음'} busy={saving} onPress={() => (last ? finish() : setStep(3))} />}
      >
        {progress}
        <View style={s.pad}>
          <T v="title1">언제부터 셀까요?</T>
          <View style={{ marginTop: 14 }} accessibilityRole="radiogroup">
            {STARTS.map((o) => (
              <Pick key={o.days} title={o.label} on={o.days === startDays} onPress={() => setStartDays(o.days)} />
            ))}
          </View>
        </View>
      </Page>
    );
  }

  // 100일 뒤
  const gain = [per100 > 0 ? wonSay(per100) : '', min100 > 0 ? duration(min100) : ''].filter(Boolean).join('과 ');
  return (
    <Page onBack={back} scroll={false} bottom={<Btn title="시작하기" busy={saving} onPress={finish} />}>
      {progress}
      <View style={s.plan}>
        <Crew list={picked.map(buddyFor)} />
        <T v="title1" align="center" style={{ marginTop: 20 }}>
          {gain ? `100일을 참으면\n${gain}을 아껴요` : '이제 100일을 세어 볼게요'}
        </T>
        <T v="body" color={c.ink2} align="center" style={{ marginTop: 10 }}>
          못 참은 날이 있어도{'\n'}참은 날은 그대로 남아요.
        </T>
      </View>
    </Page>
  );
}

const s = StyleSheet.create({
  pad: { paddingHorizontal: 24, paddingTop: 22 },
  progress: { height: 3, backgroundColor: c.fill, marginHorizontal: 24 },
  progressFill: { height: 3, backgroundColor: c.ink },
  buddy: { width: 48, height: 48, marginRight: -8 },
  nameInput: {
    fontFamily: f.bold,
    fontSize: 20,
    color: c.ink,
    borderBottomWidth: 1.5,
    borderBottomColor: c.ink,
    height: 56,
    marginTop: 10,
    outlineStyle: 'none',
  } as object,
  limit: { paddingVertical: 16 },
  plan: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingBottom: 40 },
});

/** 고른 습관의 루파들 (넷까지) */
function Crew({ list }: { list: Buddy[] }) {
  const few = list.slice(0, 4);
  const size = [0, 200, 150, 124, 106][few.length] ?? 200;
  return (
    <View style={{ flexDirection: 'row' }}>
      {few.map((b, i) => (
        <Image key={i} source={few.length === 1 ? b.pose : b.hello} style={{ width: size, height: size, marginLeft: i ? -size * 0.18 : 0 }} accessibilityIgnoresInvertColors />
      ))}
    </View>
  );
}
