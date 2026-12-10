import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { ReactNode, useMemo, useRef, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { keptDates } from '../core/garlic';
import { tankItemOf } from '../core/tank';
import { GROW_DAYS, GROW_KEYS, growthNote, keyPreview } from '../core/growth';
import { formatKorean } from '../lib/date';
import { useStore } from '../state/Store';
import { buddyOf } from '../ui/buddy';
import { GrowBuddy } from '../ui/GrowBuddy';
import { HabitChips } from '../ui/HabitChips';
import { Icon } from '../ui/Icon';
import { Page } from '../ui/Page';
import { Pearl } from '../ui/Pearl';
import { T } from '../ui/T';
import { TankGlyph } from '../ui/Tank';
import { c, MAX_W, r } from '../ui/tokens';

/**
 * 성장 앨범: 첫날과 고른 날을 나란히, 날짜를 끌어서 하루씩, 특별한 성장 기록, 100일째 완성 기록.
 * 모습은 참은 날 수만으로 정해지니 따로 저장하지 않고 그때그때 그린다.
 */
export default function Album() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { loaded, habits, active, stats, data, today } = useStore();
  const { width: winW } = useWindowDimensions();
  const [habitId, setHabitId] = useState<string | undefined>(id);
  const habit = habits.find((h) => h.id === habitId) ?? active;
  const st = habit ? stats[habit.id] : null;
  const reached = Math.min(st?.garlic ?? 0, GROW_DAYS);
  const [picked, setPicked] = useState<number | null>(null);
  const dates = useMemo(() => (habit ? keptDates(habit, data.logs[habit.id], today) : []), [habit, data.logs, today]);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  if (!habit || !st) return <Redirect href="/" />;

  const b = buddyOf(habit);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const width = Math.min(winW, MAX_W) - 32;
  const sel = Math.max(Math.min(picked ?? reached, reached), reached > 0 ? 1 : 0);
  const fig = Math.floor((width - 28) / 2);
  const dateOf = (k: number) => (k >= 1 && dates[k - 1] ? formatKorean(dates[k - 1]) : '');
  const done = st.garlic >= GROW_DAYS;

  return (
    <Page onBack={back} title="성장 앨범">
      {habits.length > 1 ? (
        <View style={{ marginTop: 4 }}>
          <HabitChips
            habits={habits}
            activeId={habit.id}
            onPick={(h) => {
              setHabitId(h);
              setPicked(null);
            }}
          />
        </View>
      ) : null}

      <View style={s.pad}>
        {/* 첫날 ↔ 고른 날 */}
        <View style={[s.compare, { backgroundColor: b.tint }]}>
          <Side label={reached > 0 ? '1일째' : '지금'} date={dateOf(1)} ink={b.ink}>
            <GrowBuddy buddy={habit.buddy} day={reached > 0 ? 1 : 0} size={fig} />
          </Side>
          <View style={s.arrow} pointerEvents="none">
            <Icon name="chevronRight" size={18} color={b.ink} stroke={2.4} />
          </View>
          {reached > 0 ? (
            <Side label={sel === reached && !done ? `${sel}일째 · 지금` : `${sel}일째`} date={dateOf(sel)} ink={b.ink}>
              <GrowBuddy buddy={habit.buddy} day={sel} size={fig} duration={420} />
            </Side>
          ) : (
            <View style={[s.side, { width: fig, height: fig + 44, justifyContent: 'center' }]}>
              <T v="callout" color={c.ink2} align="center">
                첫 칸을 채우면{'\n'}여기서 비교해요
              </T>
            </View>
          )}
        </View>

        {reached > 0 ? (
          <>
            <View style={s.noteRow}>
              <T v="calloutStrong" style={{ flex: 1 }} numberOfLines={1}>
                {growthNote(sel, habit.buddy)}
              </T>
              <Step icon="chevronLeft" label="하루 전" off={sel <= 1} onPress={() => setPicked(Math.max(1, sel - 1))} />
              <Step icon="chevronRight" label="하루 뒤" off={sel >= reached} onPress={() => setPicked(Math.min(reached, sel + 1))} />
            </View>
            <Scrub width={width} reached={reached} sel={sel} color={b.deep} onPick={setPicked} />
            <T v="caption" color={c.ink3} style={{ marginTop: 8 }}>
              막대를 끌면 하루씩 자라는 모습을 볼 수 있어요
            </T>
          </>
        ) : null}

        {/* 100일째 완성 기록 */}
        <View style={[s.final, { borderColor: done ? b.deep : c.line, backgroundColor: done ? b.tint : c.bg }]}>
          {done ? (
            <Pressable accessibilityRole="button" accessibilityLabel="다 자란 모습 보기" onPress={() => setPicked(GROW_DAYS)} style={s.finalIn}>
              <View style={[s.finalArt, { backgroundColor: c.white }]}>
                <GrowBuddy buddy={habit.buddy} day={GROW_DAYS} size={92} />
              </View>
              <View style={{ flex: 1 }}>
                <T v="captionStrong" color={b.ink}>
                  다 자란 날 · {dateOf(GROW_DAYS)}
                </T>
                <T v="title3" style={{ marginTop: 2 }}>
                  진주빛 {b.name} 완성
                </T>
                <T v="caption" color={c.ink2} style={{ marginTop: 2 }}>
                  100일 동안 같이 자랐어요. 이 모습은 앞으로도 그대로예요.
                </T>
              </View>
            </Pressable>
          ) : (
            <View style={s.finalIn}>
              <View style={[s.finalArt, s.dashed, { borderColor: c.line }]}>
                <Pearl size={26} />
              </View>
              <View style={{ flex: 1 }}>
                <T v="captionStrong" color={c.ink3}>
                  100일째 · 앞으로 {GROW_DAYS - st.garlic}일
                </T>
                <T v="title3" style={{ marginTop: 2 }}>
                  다 자란 모습이 여기 남아요
                </T>
                <T v="caption" color={c.ink2} style={{ marginTop: 2 }}>
                  했어인 날이 있어도 자란 만큼은 그대로 이어져요.
                </T>
              </View>
            </View>
          )}
        </View>

        <T v="title3" style={{ marginTop: 28, marginBottom: 6 }}>
          특별한 성장
        </T>
        {GROW_KEYS.map((k) => {
          const got = st.garlic >= k;
          return (
            <Pressable
              key={k}
              accessibilityRole="button"
              accessibilityLabel={got ? `${k}일째 ${keyPreview(k, habit.buddy)} 보기` : `${k}일째 ${keyPreview(k, habit.buddy)}, 앞으로 ${k - st.garlic}일`}
              disabled={!got}
              onPress={() => setPicked(k)}
              style={({ pressed }) => [s.key, pressed && { opacity: 0.7 }]}
            >
              {got ? (
                <View style={[s.keyArt, { backgroundColor: sel === k ? b.tint : c.fill }]}>
                  <GrowBuddy buddy={habit.buddy} day={k} size={60} />
                </View>
              ) : (
                <View style={[s.keyArt, s.dashed, { borderColor: c.line }]}>
                  <T v="captionStrong" color={c.mute}>
                    {k}
                  </T>
                </View>
              )}
              <View style={{ flex: 1 }}>
                <T v="calloutStrong" color={got ? c.ink : c.ink3}>
                  {k}일째 · {keyPreview(k, habit.buddy)}
                </T>
                <T v="caption" color={c.ink3} style={{ marginTop: 1 }}>
                  {got ? dateOf(k) : `앞으로 ${k - st.garlic}일`}
                </T>
              </View>
              {got && tankItemOf(k) ? <TankGlyph id={tankItemOf(k)!.id} size={20} color={b.deep} cut={c.white} /> : null}
            </Pressable>
          );
        })}
      </View>
    </Page>
  );
}

function Side({ label, date, ink, children }: { label: string; date: string; ink: string; children: ReactNode }) {
  return (
    <View style={s.side}>
      {children}
      <T v="captionStrong" color={ink} style={{ marginTop: 4 }}>
        {label}
      </T>
      <T v="caption" color={c.ink3} style={{ minHeight: 18 }}>
        {date}
      </T>
    </View>
  );
}

function Step({ icon, label, off, onPress }: { icon: 'chevronLeft' | 'chevronRight'; label: string; off: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={off} onPress={onPress} hitSlop={6} style={({ pressed }) => [s.step, pressed && { backgroundColor: '#E6E6EB' }]}>
      <Icon name={icon} size={18} color={off ? c.mute : c.ink} stroke={2.2} />
    </Pressable>
  );
}

/** 1~100일 막대: 지금까지 자란 곳만 고를 수 있고, 특별한 날에 작은 점 */
function Scrub({ width, reached, sel, color, onPick }: { width: number; reached: number; sel: number; color: string; onPick: (n: number) => void }) {
  const W = width;
  const at = (x: number) => Math.max(1, Math.min(reached, Math.round((x / W) * (GROW_DAYS - 1)) + 1));
  const pick = useRef(onPick);
  pick.current = onPick;
  const geo = useRef({ at });
  geo.current.at = at;
  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > Math.abs(g.dy),
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (e) => pick.current(geo.current.at(e.nativeEvent.locationX)),
        onPanResponderMove: (e) => pick.current(geo.current.at(e.nativeEvent.locationX)),
      }),
    [],
  );
  const x = (n: number) => ((n - 1) / (GROW_DAYS - 1)) * W;
  return (
    <View
      style={{ width: W, height: 36, justifyContent: 'center', marginTop: 10 }}
      {...pan.panHandlers}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={`${sel}일째 모습`}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => onPick(e.nativeEvent.actionName === 'increment' ? Math.min(reached, sel + 1) : Math.max(1, sel - 1))}
    >
      <View pointerEvents="none" style={[s.track, { width: W }]} />
      <View pointerEvents="none" style={[s.track, { width: Math.max(6, x(reached) + 3), backgroundColor: color, opacity: 0.35 }]} />
      {GROW_KEYS.map((k) => (
        <View
          key={k}
          pointerEvents="none"
          style={[s.tick, { left: Math.min(W - 6, Math.max(0, x(k) - 3)), backgroundColor: k <= reached ? color : '#D4D4DC' }]}
        />
      ))}
      <View pointerEvents="none" style={[s.knob, { left: Math.min(W - 22, Math.max(0, x(sel) - 11)), borderColor: color }]} />
    </View>
  );
}

const s = StyleSheet.create({
  pad: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 32 },
  compare: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', borderRadius: r.xl, paddingHorizontal: 8, paddingTop: 18, paddingBottom: 14 },
  side: { alignItems: 'center' },
  arrow: { position: 'absolute', left: '50%', top: '42%', marginLeft: -15, width: 30, height: 30, borderRadius: 15, backgroundColor: c.white, alignItems: 'center', justifyContent: 'center' },
  noteRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16 },
  step: { width: 36, height: 36, borderRadius: 18, backgroundColor: c.fill, alignItems: 'center', justifyContent: 'center' },
  track: { position: 'absolute', left: 0, height: 6, borderRadius: 3, backgroundColor: c.fill },
  tick: { position: 'absolute', width: 6, height: 6, borderRadius: 3, top: 15 },
  knob: { position: 'absolute', top: 7, width: 22, height: 22, borderRadius: 11, backgroundColor: c.white, borderWidth: 3 },
  final: { marginTop: 24, borderRadius: r.lg, borderWidth: 1.5 },
  finalIn: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 },
  finalArt: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  dashed: { borderWidth: 1.5, borderStyle: 'dashed' },
  key: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 8 },
  keyArt: { width: 68, height: 68, borderRadius: 34, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
