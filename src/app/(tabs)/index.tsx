import { Redirect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Image, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { dalgomSays } from '../../content/dalgom';
import { GOLD, isGold, WALL } from '../../core/garlic';
import { duration, wonShort } from '../../core/format';
import type { Habit } from '../../core/model';
import { useStore } from '../../state/Store';
import { Btn } from '../../ui/Button';
import { Garlic } from '../../ui/Garlic';
import { GarlicBoard } from '../../ui/GarlicBoard';
import { Icon } from '../../ui/Icon';
import { IconTile, Row } from '../../ui/Row';
import { FACE, phaseOf, Scene } from '../../ui/Scene';
import { Sheet } from '../../ui/Sheet';
import { T } from '../../ui/T';
import { c, MAX_W, r } from '../../ui/tokens';

const native = Platform.OS !== 'web';

export default function Home() {
  const { loaded, habits, active, stats, data, today, mark, markSeen, setActive } = useStore();
  const { width: winW } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [slipOpen, setSlipOpen] = useState(false);
  const plus = useRef(new Animated.Value(0)).current;

  const habit = active;
  const st = habit ? stats[habit.id] : null;

  const onArrived = useCallback(() => {
    if (habit && st) markSeen(habit.id, st.garlic);
  }, [habit, st, markSeen]);

  // 처음 들어왔는데 볼 마늘이 없으면 바로 '본 것'으로
  useEffect(() => {
    if (habit && st && (data.seen[habit.id] ?? -1) > st.garlic) markSeen(habit.id, st.garlic);
  }, [habit, st, data.seen, markSeen]);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  if (!habit || !st) return <Redirect href="/onboarding" />;

  const width = Math.min(winW, MAX_W);
  const phase = phaseOf(new Date().getHours());
  const { pose, line } = dalgomSays(st, habit.kind, phase);
  const seen = data.seen[habit.id] ?? st.garlic;
  const left = Math.max(0, WALL * st.season - st.garlic);
  const toGold = st.nextGold - st.garlic;

  const keep = () => {
    mark(habit.id, today, 'kept');
    plus.setValue(0);
    Animated.timing(plus, { toValue: 1, duration: 1100, useNativeDriver: native }).start();
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style={phase === 'night' ? 'light' : 'dark'} />
      <ScrollView contentContainerStyle={{ alignItems: 'center', paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        <View style={{ width, backgroundColor: c.bg }}>
          <Scene width={width} phase={phase} pose={pose} sprigs={st.filled} bubble={line} topInset={insets.top}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="자랑 카드 만들기"
              onPress={() => router.push('/share')}
              style={[s.roundBtn, { top: insets.top + 10, right: 16 }]}
            >
              <Icon name="share" size={20} color={c.ink} />
            </Pressable>
          </Scene>

          {/* 흰 시트: 풍경 위로 살짝 올라온다 */}
          <View style={s.sheet}>
            <HabitChips habits={habits} activeId={habit.id} onPick={setActive} />

            <View style={{ paddingHorizontal: 24, paddingTop: 18 }}>
              <T v="callout" color={c.ink2}>
                {habit.name} 참은 날
              </T>
              <View style={s.countRow}>
                <T v="display" style={{ fontVariant: ['tabular-nums'] }}>
                  {st.garlic}
                </T>
                <T v="title2" style={{ marginLeft: 3, marginBottom: 7 }}>
                  일
                </T>
              </View>

              <View style={s.track} accessibilityLabel={`백일까지 ${left}일 남음`}>
                <View style={[s.fill, { width: `${Math.max(st.filled, 1.5)}%` }]} />
              </View>
              <View style={s.trackLabels}>
                <T v="caption" color={c.ink3}>
                  {st.filled >= WALL ? '동굴 졸업!' : `백일까지 ${left}일`}
                  {st.season > 1 ? ` · 시즌 ${st.season}` : ''}
                </T>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Garlic size={14} tone="solid" color={c.gold} line={c.white} />
                  <T v="captionStrong" color={c.goldInk}>
                    황금 마늘까지 {toGold}일
                  </T>
                </View>
              </View>

              <View style={{ marginTop: 22 }}>
                {st.pending ? (
                  <View style={s.actions}>
                    <Btn title="했어" kind="secondary" onPress={() => setSlipOpen(true)} style={{ flex: 1 }} label="오늘 했어요" />
                    <Btn title="오늘도 참았어" onPress={keep} style={{ flex: 2.2 }} />
                    <Animated.View
                      pointerEvents="none"
                      style={[
                        s.plus,
                        {
                          opacity: plus.interpolate({ inputRange: [0, 0.1, 0.75, 1], outputRange: [0, 1, 1, 0] }),
                          transform: [{ translateY: plus.interpolate({ inputRange: [0, 1], outputRange: [0, -36] }) }],
                        },
                      ]}
                    >
                      <Garlic size={16} tone="solid" color={c.white} line={c.brand} />
                      <T v="captionStrong" color={c.white}>
                        +1
                      </T>
                    </Animated.View>
                  </View>
                ) : st.todayMark ? (
                  <TodayDone habit={habit} slip={st.todayMark === 'slip'} onUndo={() => mark(habit.id, today, null)} />
                ) : (
                  <View style={[s.doneBox, { backgroundColor: c.fill }]}>
                    <T v="calloutStrong" color={c.ink2}>
                      {habit.startDate} 부터 시작해요
                    </T>
                  </View>
                )}
              </View>
            </View>

            <View style={s.statsRow}>
              <Stat label="연속" value={`${st.streak}일`} />
              <View style={s.vline} />
              {habit.perDay > 0 ? (
                <Stat label="아낀 돈" value={wonShort(st.savedMoney)} />
              ) : habit.minutes > 0 ? (
                <Stat label="아낀 시간" value={duration(st.savedMinutes)} />
              ) : (
                <Stat label="황금 마늘" value={`${countGold(st.garlic)}개`} />
              )}
              <View style={s.vline} />
              <Stat label="최고 기록" value={`${st.best}일`} />
            </View>
          </View>

          <View style={s.band} />

          <View style={s.section}>
            <View style={s.sectionHead}>
              <T v="title3">마늘 100알 모으기</T>
              <T v="callout" color={c.ink3} style={{ fontVariant: ['tabular-nums'] }}>
                {st.filled} / {WALL}
              </T>
            </View>
            <GarlicBoard key={`${habit.id}-${st.season}`} filled={st.filled} today={st.pending} arriveFrom={seen - (st.season - 1) * WALL} onArrived={onArrived} />
            <View style={s.legend}>
              <Legend color={c.brand} text="참은 날" />
              <Legend color={c.gold} text={`황금 마늘 ${GOLD.join('·')}`} />
            </View>
          </View>

          <View style={s.band} />

          <View style={{ paddingVertical: 6 }}>
            <Row
              left={
                <IconTile bg={c.brandSoft}>
                  <Icon name="wind" size={22} color={c.brandInk} />
                </IconTile>
              }
              title="참기 힘들 때"
              sub="60초 숨 고르기 · 바로 쓰는 팁"
              onPress={() => router.navigate('/sos')}
            />
            <Row
              left={
                <View style={s.avatar}>
                  <Image source={FACE} style={{ width: '100%', height: '100%' }} />
                </View>
              }
              title="달곰에게 털어놓기"
              sub="오늘 있었던 일, 그냥 말해도 돼요"
              onPress={() => router.navigate('/dalgom')}
            />
          </View>
        </View>
      </ScrollView>

      <Sheet open={slipOpen} onClose={() => setSlipOpen(false)}>
        <View style={{ alignItems: 'center' }}>
          <Image source={require('../../../assets/dalgom/mug.png')} style={{ width: 120, height: 120 }} />
          <T v="title2" align="center" style={{ marginTop: 8 }}>
            괜찮아요, 그럴 수 있어요
          </T>
          <T v="callout" color={c.ink2} align="center" style={{ marginTop: 8 }}>
            오늘 칸만 비워 둘게요.{'\n'}지금까지 모은 마늘 {st.garlic}알은 그대로예요.
          </T>
        </View>
        <View style={[s.actions, { marginTop: 24 }]}>
          <Btn title="취소" kind="secondary" onPress={() => setSlipOpen(false)} style={{ flex: 1 }} />
          <Btn
            title="오늘은 했어요"
            kind="dark"
            onPress={() => {
              setSlipOpen(false);
              mark(habit.id, today, 'slip');
            }}
            style={{ flex: 2 }}
          />
        </View>
      </Sheet>
    </View>
  );
}

function countGold(garlic: number): number {
  let n = 0;
  for (let g = 1; g <= garlic; g++) if (isGold(g)) n++;
  return n;
}

function HabitChips({ habits, activeId, onPick }: { habits: Habit[]; activeId: string; onPick: (id: string) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
      {habits.map((h) => {
        const on = h.id === activeId;
        return (
          <Pressable
            key={h.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onPick(h.id)}
            style={[s.chip, on ? { backgroundColor: c.ink } : { backgroundColor: c.fill }]}
          >
            <Icon name={h.kind} size={16} color={on ? c.white : c.ink2} stroke={2} />
            <T v="calloutStrong" color={on ? c.white : c.ink2}>
              {h.name}
            </T>
          </Pressable>
        );
      })}
      <Pressable accessibilityRole="button" accessibilityLabel="습관 추가" onPress={() => router.push('/habits/add')} style={[s.chip, s.chipAdd]}>
        <Icon name="plus" size={16} color={c.ink2} stroke={2} />
        <T v="calloutStrong" color={c.ink2}>
          추가
        </T>
      </Pressable>
    </ScrollView>
  );
}

function TodayDone({ habit, slip, onUndo }: { habit: Habit; slip: boolean; onUndo: () => void }) {
  return (
    <View style={[s.doneBox, { backgroundColor: slip ? c.warmSoft : c.brandSoft }]}>
      <View style={[s.doneIcon, { backgroundColor: slip ? c.warm : c.brand }]}>
        {slip ? <Icon name="heart" size={16} color={c.white} stroke={2.2} /> : <Icon name="check" size={16} color={c.white} stroke={2.6} />}
      </View>
      <View style={{ flex: 1 }}>
        <T v="calloutStrong" color={slip ? c.warmInk : c.brandInk}>
          {slip ? (habit.kind === 'alcohol' ? '오늘은 해장 모드예요' : '오늘 칸은 비워 둘게요') : '오늘 마늘 받았어요'}
        </T>
        <T v="caption" color={c.ink2} style={{ marginTop: 1 }}>
          {slip ? '모은 마늘은 그대로예요. 내일 다시 모아요' : '내일도 이 시간에 만나요'}
        </T>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="오늘 기록 취소" onPress={onUndo} hitSlop={10}>
        <T v="captionStrong" color={c.ink3}>
          취소
        </T>
      </Pressable>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <T v="caption" color={c.ink3}>
        {label}
      </T>
      <T v="title3" style={{ marginTop: 2, fontVariant: ['tabular-nums'] }}>
        {value}
      </T>
    </View>
  );
}

function Legend({ color, text }: { color: string; text: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
      <T v="caption" color={c.ink3}>
        {text}
      </T>
    </View>
  );
}

const s = StyleSheet.create({
  roundBtn: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheet: {
    marginTop: -26,
    backgroundColor: c.bg,
    borderTopLeftRadius: r.xl,
    borderTopRightRadius: r.xl,
    paddingTop: 20,
  },
  chips: { paddingHorizontal: 20, gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 36, paddingHorizontal: 14, borderRadius: r.pill },
  chipAdd: { backgroundColor: c.bg, borderWidth: 1, borderColor: c.line },
  countRow: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 2 },
  track: { height: 8, borderRadius: 4, backgroundColor: c.fill, marginTop: 14, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4, backgroundColor: c.brand },
  trackLabels: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  actions: { flexDirection: 'row', gap: 8 },
  plus: {
    position: 'absolute',
    right: 18,
    top: -6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: c.brand,
    borderRadius: r.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  doneBox: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: r.md, paddingHorizontal: 16, paddingVertical: 14, minHeight: 56 },
  doneIcon: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  statsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 22, marginBottom: 24, paddingHorizontal: 12 },
  vline: { width: StyleSheet.hairlineWidth, height: 28, backgroundColor: c.line },
  band: { height: 10, backgroundColor: c.band },
  section: { paddingHorizontal: 20, paddingTop: 22, paddingBottom: 22 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 16 },
  legend: { flexDirection: 'row', gap: 16, marginTop: 14 },
  avatar: { width: 40, height: 40, borderRadius: 13, overflow: 'hidden', backgroundColor: '#EAF2EC' },
});
