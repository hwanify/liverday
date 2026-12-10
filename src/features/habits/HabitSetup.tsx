import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { duration, won } from '../../core/format';
import { BuddyId, pickBuddies } from '../../core/buddy';
import { CUSTOM_PRESET, FREE_HABITS, HabitKind, NAME_MAX, presetOf, PRESETS } from '../../core/habits';
import { addDays, todayKey } from '../../lib/date';
import type { NewHabit } from '../../state/Store';
import { Btn } from '../../ui/Button';
import { Icon } from '../../ui/Icon';
import { Page } from '../../ui/Page';
import { BUDDY, Buddy, WATER } from '../../ui/buddy';
import { Face } from '../../ui/Face';
import { T } from '../../ui/T';
import { TankGlyph } from '../../ui/Tank';
import { c, f, r } from '../../ui/tokens';
import { usePro } from '../pro/ProProvider';
import { AmountField } from './AmountField';
import { HabitTile } from './HabitTile';

type Draft = { kind: HabitKind; name: string; perDay: number; minutes: number };

const STARTS = [
  { label: '오늘부터', sub: '오늘 밤 첫 칸을 채워요', days: 0 },
  { label: '어제부터', sub: '어제 몫 1칸을 먼저 채워요', days: -1 },
  { label: '일주일 전부터', sub: '이미 참고 있었다면, 7칸을 먼저 채워요', days: -7 },
  { label: '한 달 전부터', sub: '30칸을 먼저 채워요', days: -30 },
];

/**
 * 습관 고르기 → 하루 비용 → 시작일 → (처음이면) 100일 계획.
 * existing: 이미 하고 있는 습관 종류 (다시 고를 수 없음), activeCount: 지금 진행 중인 습관 수,
 * taken: 지금 함께하는 우파들 (새 습관에는 덜 쓰는 친구부터 붙인다)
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
  const buddyFor = (k: HabitKind): Buddy => BUDDY[buddies[picked.indexOf(k)] ?? 'pink'];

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
        bottom={<Btn title={picked.length ? `다음 · ${picked.length}개` : '다음'} disabled={!pickValid} onPress={() => setStep(1)} />}
      >
        {progress}
        <View style={s.pad}>
          <T v="title1">무엇을 참아 볼까요?</T>
          <T v="callout" color={c.ink2} style={{ marginTop: 6 }}>
            {isPro ? '고를 때마다 우파 한 마리가 같이해요.' : `고를 때마다 우파 한 마리가 같이해요. 무료는 ${FREE_HABITS}개까지예요.`}
          </T>
          <View style={s.grid}>
            {[...PRESETS, CUSTOM_PRESET].map((p) => (
              <HabitTile
                key={p.kind}
                kind={p.kind}
                name={p.kind === 'custom' ? '직접 만들기' : p.name}
                hint={p.hint}
                on={picked.includes(p.kind)}
                buddy={picked.includes(p.kind) ? buddyFor(p.kind) : undefined}
                locked={p.kind !== 'custom' && existing.includes(p.kind)}
                onPress={() => toggle(p.kind)}
              />
            ))}
          </View>
          {picked.includes('custom') ? (
            <View style={s.customBox}>
              <T v="captionStrong" color={c.ink2}>
                참고 싶은 것의 이름
              </T>
              <TextInput
                value={customName}
                onChangeText={(t) => setCustomName(t.slice(0, NAME_MAX))}
                placeholder="예: 커피, 군것질, 늦잠"
                placeholderTextColor={c.mute}
                style={s.nameInput}
                accessibilityLabel="직접 만들 습관 이름"
                autoFocus
              />
            </View>
          ) : null}
          {limitHit ? (
            <Pressable accessibilityRole="button" onPress={() => router.push('/paywall?from=habits')} style={s.limit}>
              <Icon name="lock" size={18} color={c.goldInk} />
              <T v="calloutStrong" color={c.goldInk} style={{ flex: 1 }}>
                무료는 {FREE_HABITS}개까지예요. Pro면 몇 개든 함께해요
              </T>
              <Icon name="chevronRight" size={18} color={c.goldInk} />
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
          <T v="callout" color={c.ink2} style={{ marginTop: 6 }}>
            참은 날마다 이만큼 아낀 걸로 쌓아 드려요.{'\n'}대충 적어도 괜찮아요. 나중에 바꿀 수 있어요.
          </T>
          <View style={{ gap: 12, marginTop: 24 }}>
            {list.map((d) => {
              const unit = d.minutes > 0 && d.perDay === 0 ? 'time' : 'money';
              return (
                <AmountField
                  key={d.kind}
                  kind={d.kind}
                  name={d.name || '직접 만들기'}
                  unit={unit}
                  value={unit === 'time' ? d.minutes : d.perDay}
                  onChange={(n) => setDraft(d.kind, unit === 'time' ? { minutes: n } : { perDay: n })}
                  buddy={buddyFor(d.kind)}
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
          <T v="callout" color={c.ink2} style={{ marginTop: 6 }}>
            이미 참고 있었다면 그날부터 세요. 그동안 몫은 칸으로 바로 채워 드려요.
          </T>
          <View style={{ gap: 10, marginTop: 24 }} accessibilityRole="radiogroup">
            {STARTS.map((o) => {
              const on = o.days === startDays;
              return (
                <Pressable
                  key={o.days}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  onPress={() => setStartDays(o.days)}
                  style={[s.option, on && s.optionOn]}
                >
                  <View style={{ flex: 1 }}>
                    <T v="bodyStrong">{o.label}</T>
                    <T v="caption" color={c.ink3} style={{ marginTop: 1 }}>
                      {o.sub}
                    </T>
                  </View>
                  <View style={[s.radio, on && s.radioOn]}>{on ? <View style={s.radioDot} /> : null}</View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </Page>
    );
  }

  // 100일 계획
  return (
    <Page onBack={back} bottom={<Btn title="좋아요, 시작할게요" busy={saving} onPress={finish} />}>
      {progress}
      <View style={[s.pad, { alignItems: 'center' }]}>
        <PlanArt list={picked.map(buddyFor)} />
        <T v="title3" color={c.ink2} align="center" style={{ marginTop: 12 }}>
          {list.map((d) => d.name).join(' · ')}, 100일 참으면
        </T>
        <T v="display" align="center" style={{ marginTop: 6, fontVariant: ['tabular-nums'] }}>
          {per100 > 0 ? won(per100) : min100 > 0 ? duration(min100) : '100칸'}
        </T>
        {per100 > 0 && min100 > 0 ? (
          <T v="title2" align="center" color={c.ink2} style={{ marginTop: 2 }}>
            + {duration(min100)}
          </T>
        ) : null}
        <T v="title3" color={c.ink2} align="center" style={{ marginTop: 6 }}>
          {per100 > 0 || min100 > 0 ? '아낄 수 있어요' : '우파랑 같이 채워요'}
        </T>
        <View style={s.planBox}>
          {[
            ['참은 날마다', '한 칸씩 채워져요'],
            ['했어도 괜찮아요', '그날 칸만 비어요'],
            ['1·3·7·14·30·50·100일엔', '수조에 깜짝 선물이 와요'],
            ['100칸을 채우면', '졸업!'],
          ].map(([a, b], i) => (
            <View key={a} style={s.planRow}>
              {i === 2 ? <TankGlyph id="gift" size={16} color={buddyFor(picked[0]).ink} /> : <View style={[s.planDot, { backgroundColor: buddyFor(picked[0]).deep }]} />}
              <T v="calloutStrong">{a}</T>
              <T v="callout" color={c.ink2} style={{ flex: 1 }}>
                {b}
              </T>
            </View>
          ))}
        </View>
      </View>
    </Page>
  );
}

const s = StyleSheet.create({
  pad: { paddingHorizontal: 20, paddingTop: 20 },
  progress: { height: 3, backgroundColor: c.fill, marginHorizontal: 20, borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: 3, backgroundColor: c.brand, borderRadius: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 24 },
  customBox: { marginTop: 14, borderRadius: r.lg, backgroundColor: c.band, padding: 16 },
  nameInput: {
    fontFamily: f.semibold,
    fontSize: 18,
    color: c.ink,
    borderBottomWidth: 1.5,
    borderBottomColor: c.brand,
    paddingVertical: 8,
    marginTop: 6,
    outlineStyle: 'none',
  } as object,
  limit: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14, padding: 14, borderRadius: r.md, backgroundColor: c.goldSoft },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: r.lg, borderWidth: 1.5, borderColor: c.line, paddingHorizontal: 18, paddingVertical: 16 },
  optionOn: { borderColor: c.ink, backgroundColor: c.bg },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: c.mute, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: c.brand },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: c.brand },
  planArt: { width: 176, height: 176, borderRadius: 88, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  planRowArt: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', alignSelf: 'stretch', borderRadius: 28, paddingTop: 18, paddingBottom: 10, marginTop: 8 },
  planBox: { alignSelf: 'stretch', marginTop: 28, borderRadius: r.lg, backgroundColor: c.band, padding: 18, gap: 12 },
  planRow: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 22 },
  planDot: { width: 10, height: 10, borderRadius: 5, marginHorizontal: 3 },
});

/** 100일 계획 화면 위쪽: 고른 습관의 우파들 (넷까지 그림, 더 있으면 얼굴) */
function PlanArt({ list }: { list: Buddy[] }) {
  if (list.length <= 1) {
    const b = list[0] ?? BUDDY.pink;
    return (
      <View style={[s.planArt, { backgroundColor: b.tint }]}>
        <Image source={b.pose} style={{ width: 150, height: 150 }} accessibilityIgnoresInvertColors />
      </View>
    );
  }
  if (list.length <= 4) {
    const size = list.length === 2 ? 132 : list.length === 3 ? 108 : 92;
    return (
      <View style={[s.planRowArt, { backgroundColor: WATER.tint }]}>
        {list.map((b, i) => (
          <Image key={i} source={b.hello} style={{ width: size, height: size, marginLeft: i ? -size * 0.18 : 0 }} accessibilityIgnoresInvertColors />
        ))}
      </View>
    );
  }
  return (
    <View style={{ flexDirection: 'row', gap: 6, marginTop: 8 }}>
      {list.map((b, i) => (
        <Face key={i} buddy={b} size={48} />
      ))}
    </View>
  );
}
