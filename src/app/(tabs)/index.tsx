import { Redirect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Image, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { duration, won, wonShort } from '../../core/format';
import { isGold, pendingGold, WALL } from '../../core/garlic';
import type { Habit } from '../../core/model';
import { nextGift, RARITY, tankAt, tankItemOf } from '../../core/tank';
import { formatKorean } from '../../lib/date';
import { useStore } from '../../state/Store';
import { Btn } from '../../ui/Button';
import { Buddy, buddyOf } from '../../ui/buddy';
import { GiftRoad } from '../../ui/GiftRoad';
import { WornBuddy } from '../../ui/Wear';
import { Face } from '../../ui/Face';
import { HabitChips } from '../../ui/HabitChips';
import { Icon } from '../../ui/Icon';
import { phaseOf, Pond } from '../../ui/Pond';
import { IconTile, Row } from '../../ui/Row';
import { Sheet } from '../../ui/Sheet';
import { T } from '../../ui/T';
import { GiftBox, Sparkles, starPath, TankGlyph, TankLayer } from '../../ui/Tank';
import { c, MAX_W, night as N, r } from '../../ui/tokens';

const native = Platform.OS !== 'web';

/** 두 번째 100일부터: 수조는 이미 다 찼으니 선물 날마다 한마디 */
const AGAIN_LINE: Record<number, string> = {
  1: '두 번째 100일의 첫날이에요. 시작이 제일 어려운 거 알죠?',
  3: '또 사흘을 참았어요. 조금씩 익숙해지고 있어요.',
  7: '일주일을 참았어요. 한 주를 통째로 해낸 거예요.',
  14: '두 주를 참았어요. 꾸준함이 보여요.',
  30: '한 달을 참았어요. 이제 습관이 되어 가요.',
  50: '절반을 넘었어요. 여기까지 온 거 진짜 대단해요.',
  100: '또 한 번 100일을 채웠어요. 정말 대단해요!',
};

export default function Home() {
  const { loaded, habits, active, stats, data, today, mark, markSeen, markCelebrated, setActive } = useStore();
  const { width: winW } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [slipOpen, setSlipOpen] = useState(false);
  const [party, setParty] = useState<{ n: number; keys: string[] } | null>(null);
  /** 선물 날: 시트에서 상자를 열기 전까지 홈 수조엔 새 물건을 숨겨 두고(hold), 닫으면 톡(pop) */
  const [gate, setGate] = useState<{ id: string; n: number; open: boolean } | null>(null);
  const reveal = useRef(new Animated.Value(0)).current;
  const plus = useRef(new Animated.Value(0)).current;

  const habit = active;
  const st = habit ? stats[habit.id] : null;

  const onArrived = useCallback(() => {
    if (habit && st) markSeen(habit.id, st.garlic);
  }, [habit, st, markSeen]);

  // 처음 들어왔는데 새로 채울 칸이 없으면 바로 '본 것'으로
  useEffect(() => {
    if (habit && st && (data.seen[habit.id] ?? -1) > st.garlic) markSeen(habit.id, st.garlic);
  }, [habit, st, data.seen, markSeen]);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  if (!habit || !st) return <Redirect href="/onboarding" />;

  const b = buddyOf(habit);
  const width = Math.min(winW, MAX_W);
  const cardW = width - 32;
  const cardH = Math.round(cardW * 0.84);
  const phase = phaseOf(new Date().getHours());
  const dark = phase === 'night';
  const fg = dark ? N.text : c.ink;
  const fg2 = dark ? N.text2 : c.ink2;
  const seen = data.seen[habit.id] ?? st.garlic;
  const left = Math.max(0, WALL * st.season - st.garlic);
  const next = nextGift(st.garlic);
  /** 축하 시트의 새 물건 (두 번째 100일부터는 없음: 수조가 이미 다 참) */
  const gift = party && party.n <= WALL ? tankItemOf(habit.id, party.n) : undefined;
  const g = gate && gate.id === habit.id ? gate : null;
  const heroKept = g && !g.open ? Math.min(st.garlic, g.n - 1) : st.garlic;
  const heroFrom = g?.open ? g.n - 1 : Math.min(seen, st.garlic);
  const sheetW = width - 48;

  const keep = () => {
    const n = st.garlic + 1;
    mark(habit.id, today, 'kept');
    plus.setValue(0);
    Animated.timing(plus, { toValue: 1, duration: 1100, useNativeDriver: native }).start();
    if (isGold(n)) {
      const { keys } = pendingGold(habit.id, n, data.celebrated);
      // 선이 다 자란 다음에 선물 상자 열기
      if (keys.length) {
        if (n <= WALL) setGate({ id: habit.id, n, open: false });
        reveal.setValue(0);
        setTimeout(() => {
          setParty({ n, keys });
          Animated.timing(reveal, { toValue: 1, duration: 350, delay: 1050, useNativeDriver: native }).start();
        }, 1300);
      }
    }
  };
  const closeParty = () => {
    if (party) markCelebrated(party.keys);
    setParty(null);
    setGate((x) => (x ? { ...x, open: true } : x));
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={{ alignItems: 'center', paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        <View style={{ width, paddingTop: insets.top + 10 }}>
          <HabitChips habits={habits} activeId={habit.id} onPick={setActive} add />

          <View style={s.hero}>
            <Pond
              buddy={b}
              width={cardW}
              height={cardH}
              phase={phase}
              scene={<TankLayer key={habit.id} buddy={b} seed={habit.id} width={cardW} height={cardH} phase={phase} kept={heroKept} from={heroFrom} delay={g?.open ? 450 : 1200} />}
              art={(F) => (
                <WornBuddy
                  key={habit.id}
                  buddy={b}
                  size={F}
                  wear={tankAt(habit.id, heroKept).filter((t) => t.kind === 'wear')}
                  from={heroFrom}
                  delay={g?.open ? 450 : 1200}
                  dark={dark}
                />
              )}
            >
              <View style={s.heroTop}>
                <T v="calloutStrong" color={dark ? N.text2 : b.ink}>
                  {habit.name} 참은 날
                </T>
                <View style={s.countRow}>
                  <T v="hero" color={fg} style={{ fontVariant: ['tabular-nums'] }}>
                    {st.garlic}
                  </T>
                  <T v="title1" color={fg} style={{ marginLeft: 2, marginBottom: 8 }}>
                    일
                  </T>
                </View>
                <View style={[s.track, { backgroundColor: dark ? N.track : 'rgba(255,255,255,0.8)' }]} accessibilityLabel={`100일까지 ${left}일 남음`}>
                  <View style={[s.trackFill, { width: `${Math.max(st.filled, 3)}%`, backgroundColor: dark ? b.body : b.deep }]} />
                </View>
                <T v="captionStrong" color={fg2} style={{ marginTop: 8 }}>
                  {st.filled >= WALL ? '100일 졸업!' : st.garlic === 0 ? '오늘부터 100일' : `${st.season > 1 ? `${st.season}번째 ` : ''}100일까지 ${left}일`}
                </T>
                <View style={s.nextRow} accessibilityLabel={next ? `${next.day}일째 깜짝 선물` : '수조 완성'}>
                  <TankGlyph id="gift" size={16} color={dark ? N.text : b.ink} cut={dark ? N.bottom : b.tint} />
                  <T v="captionStrong" color={dark ? N.text : b.ink} numberOfLines={1}>
                    {!next ? '수조 완성' : st.pending && next.left === 1 ? '오늘 깜짝 선물!' : `${next.left}일 뒤 깜짝 선물`}
                  </T>
                </View>
              </View>
            </Pond>
          </View>

          <View style={s.actionsWrap}>
            {st.pending ? (
              <View style={s.actions}>
                <Btn title="했어" kind="secondary" onPress={() => setSlipOpen(true)} style={{ flex: 1 }} label="오늘 했어요" />
                <Btn title={st.garlic === 0 ? '오늘 참았어' : '오늘도 참았어'} onPress={keep} style={{ flex: 2.2 }} />
              </View>
            ) : st.todayMark ? (
              <TodayDone buddy={b} habit={habit} slip={st.todayMark === 'slip'} onUndo={() => mark(habit.id, today, null)} />
            ) : (
              <View style={[s.doneBox, { backgroundColor: c.fill }]}>
                <T v="calloutStrong" color={c.ink2}>
                  {formatKorean(habit.startDate)}부터 시작해요
                </T>
              </View>
            )}
            {/* 누른 뒤에도 남아 있어야 해서 버튼 바깥에 둔다 */}
            <Animated.View
              pointerEvents="none"
              style={[
                s.plus,
                {
                  backgroundColor: b.ink,
                  opacity: plus.interpolate({ inputRange: [0, 0.1, 0.75, 1], outputRange: [0, 1, 1, 0] }),
                  transform: [{ translateY: plus.interpolate({ inputRange: [0, 1], outputRange: [0, -34] }) }],
                },
              ]}
            >
              <T v="captionStrong" color={c.white}>
                +1일
              </T>
            </Animated.View>
          </View>

          {st.garlic === 0 ? (
            <FirstDay habit={habit} />
          ) : (
            <View style={s.stats}>
              <Stat label="연속" value={`${st.streak}일`} />
              <View style={s.vline} />
              {habit.perDay > 0 ? (
                <Stat label="아낀 돈" value={wonShort(st.savedMoney)} />
              ) : habit.minutes > 0 ? (
                <Stat label="아낀 시간" value={duration(st.savedMinutes)} />
              ) : (
                <Stat label="선물" value={`${tankAt(habit.id, st.garlic).length}/7`} />
          )}
            <View style={s.vline} />
            <Stat label="최고 기록" value={`${st.best}일`} />
          </View>
          )}

          <View style={s.section}>
            <GiftRoad key={`${habit.id}-${st.season}`} buddy={b} seed={habit.id} kept={heroKept} filled={st.filled} pending={st.pending} arriveFrom={seen - (st.season - 1) * WALL} onArrived={onArrived} />
          </View>

          <View style={s.rows}>
            <Row
              left={
                <IconTile bg={c.white}>
                  <Icon name="wind" size={22} color={c.brandInk} />
                </IconTile>
              }
              title="참기 힘들 때"
              sub="60초 숨 고르기 · 바로 쓰는 팁"
              onPress={() => router.navigate('/sos')}
            />
            <View style={s.rowLine} />
            <Row left={<Face buddy={b} size={40} />} title="루파에게 털어놓기" sub="오늘 있었던 일, 그냥 말해도 돼요" onPress={() => router.navigate('/upa')} />
          </View>
        </View>
      </ScrollView>

      <Sheet open={slipOpen} onClose={() => setSlipOpen(false)}>
        <View style={{ alignItems: 'center' }}>
          <View style={[s.sheetArt, { backgroundColor: b.tint }]}>
            <Image source={b.hello} style={{ width: 148, height: 148 }} resizeMode="contain" />
          </View>
          <T v="title2" align="center" style={{ marginTop: 16 }}>
            괜찮아요, 그럴 수 있어요
          </T>
          <T v="callout" color={c.ink2} align="center" style={{ marginTop: 8 }}>
            오늘 하루만 쉬어 가요.{'\n'}참은 {st.garlic}일도, 수조도 그대로예요.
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

      <Sheet open={!!party} onClose={closeParty}>
        {party ? (
          <View style={{ alignItems: 'center' }}>
            {/* 수조를 한 번 더 크게: 선물 상자가 들썩이다 열리고, 새 물건이 톡 */}
            <View>
              <Pond
                buddy={b}
                width={sheetW}
                height={Math.round(sheetW * 0.6)}
                radius={24}
                scene={<TankLayer buddy={b} seed={habit.id} width={sheetW} height={Math.round(sheetW * 0.6)} kept={party.n} from={gift ? party.n - 1 : undefined} delay={1050} />}
                art={(F) => <WornBuddy buddy={b} size={F} wear={tankAt(habit.id, party.n).filter((t) => t.kind === 'wear')} from={gift ? party.n - 1 : undefined} delay={1050} />}
              />
              {gift ? (
                <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', paddingRight: sheetW * 0.25 }]}>
                  <GiftBox size={76} color={b.deep} />
                </View>
              ) : null}
              {gift?.rarity === 'epic' ? (
                // 아주 희귀: 열리면 수조 테두리가 금빛으로, 수조 곳곳이 반짝
                <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: reveal }]}>
                  <View style={[StyleSheet.absoluteFill, { borderRadius: 24, borderWidth: 3, borderColor: '#FFC93D' }]} />
                  {[
                    [0.06, 0.12],
                    [0.3, 0.05],
                    [0.55, 0.22],
                    [0.82, 0.08],
                    [0.9, 0.55],
                  ].map(([x, y], i) => (
                    <View key={i} style={{ position: 'absolute', left: x * sheetW, top: y * sheetW * 0.6, width: 34, height: 34 }}>
                      <Sparkles w={34} h={34} halo={false} k={0.8} />
                    </View>
                  ))}
                </Animated.View>
              ) : null}
            </View>
            <Animated.View style={{ alignItems: 'center', opacity: gift ? reveal : 1, transform: [{ translateY: reveal.interpolate({ inputRange: [0, 1], outputRange: [gift ? 8 : 0, 0] }) }] }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16 }}>
                <T v="captionStrong" color={b.ink}>
                  {party.n}일째
                </T>
                {gift ? (
                  <View style={[s.rarity, gift.rarity === 'epic' ? s.epicPill : gift.rarity === 'rare' ? { backgroundColor: b.tint } : { backgroundColor: c.fill }]}>
                    {gift.rarity === 'epic' ? (
                      <Svg width={12} height={12} viewBox="-10 -10 20 20">
                        <Path d={starPath(0, 0, 10, 4, 5)} fill={c.white} />
                      </Svg>
                    ) : null}
                    <T v="captionStrong" color={gift.rarity === 'epic' ? c.white : gift.rarity === 'rare' ? b.ink : c.ink2}>
                      {RARITY[gift.rarity].name}
                    </T>
                  </View>
                ) : null}
              </View>
              <T v="title1" align="center" color={gift?.rarity === 'epic' ? '#B57814' : undefined} style={{ marginTop: 4 }}>
                {gift ? gift.head : '수조가 오늘도 반짝여요'}
              </T>
              <T v="callout" color={c.ink2} align="center" style={{ marginTop: 6 }}>
                {gift?.line ?? AGAIN_LINE[((party.n - 1) % WALL) + 1] ?? '오늘도 하루 참았어요.'}
              </T>
            </Animated.View>
            <Btn title="고마워" onPress={closeParty} style={{ marginTop: 24, alignSelf: 'stretch' }} />
          </View>
        ) : null}
      </Sheet>
    </View>
  );
}

function TodayDone({ buddy, habit, slip, onUndo }: { buddy: Buddy; habit: Habit; slip: boolean; onUndo: () => void }) {
  return (
    <View style={[s.doneBox, { backgroundColor: slip ? c.fill : buddy.tint }]}>
      <View style={[s.doneIcon, { backgroundColor: slip ? c.white : buddy.ink }]}>
        {slip ? <Icon name="heart" size={16} color={buddy.ink} stroke={2.2} /> : <Icon name="check" size={16} color={c.white} stroke={2.6} />}
      </View>
      <View style={{ flex: 1 }}>
        <T v="calloutStrong" color={slip ? c.ink : buddy.ink}>
          {slip ? (habit.kind === 'alcohol' ? '오늘은 해장 모드예요' : '오늘은 쉬어 가는 날이에요') : '오늘도 참았어요'}
        </T>
        <T v="caption" color={c.ink2} style={{ marginTop: 1 }}>
          {slip ? '참은 날은 그대로예요. 내일 다시 같이 해요' : '내일도 같이 해요'}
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

/** 아직 0일: 0이 세 개 늘어선 숫자판 대신 100일 뒤에 얻는 것 하나 */
function FirstDay({ habit }: { habit: Habit }) {
  const gain = habit.perDay > 0 ? won(habit.perDay * WALL) : habit.minutes > 0 ? duration(habit.minutes * WALL) : null;
  if (!gain) return null;
  return (
    <View style={[s.stats, { justifyContent: 'center', gap: 6 }]}>
      <T v="callout" color={c.ink2}>
        100일이면
      </T>
      <T v="title3">{gain}</T>
      <T v="callout" color={c.ink2}>
        아껴요
      </T>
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

const s = StyleSheet.create({
  hero: { paddingHorizontal: 16, marginTop: 12 },
  heroTop: { position: 'absolute', left: 22, top: 22, width: '46%' },
  countRow: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 2 },
  track: { width: '84%', height: 6, borderRadius: 3, marginTop: 10, overflow: 'hidden' },
  trackFill: { height: 6, borderRadius: 3 },
  nextRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
  actionsWrap: { paddingHorizontal: 16, marginTop: 14 },
  actions: { flexDirection: 'row', gap: 8 },
  plus: {
    position: 'absolute',
    right: 30,
    top: -2,
    borderRadius: r.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  doneBox: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: r.lg, paddingHorizontal: 16, paddingVertical: 14, minHeight: 56 },
  doneIcon: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  stats: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginTop: 12, paddingVertical: 16, borderRadius: r.lg, backgroundColor: c.fill },
  vline: { width: StyleSheet.hairlineWidth, height: 28, backgroundColor: '#D9D9E0' },
  section: { paddingHorizontal: 20, paddingTop: 22 },
  rows: { marginHorizontal: 16, marginTop: 22, borderRadius: r.lg, backgroundColor: c.fill, overflow: 'hidden' },
  rowLine: { height: StyleSheet.hairlineWidth, backgroundColor: '#DEDEE5', marginLeft: 74 },
  rarity: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, paddingVertical: 2, borderRadius: r.pill },
  epicPill: { backgroundColor: '#F2B12E', paddingHorizontal: 10 },
  sheetArt: { width: 168, height: 168, borderRadius: 84, alignItems: 'center', justifyContent: 'center' },
});
