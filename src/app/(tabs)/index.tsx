import { Redirect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { growSays } from '../../content/upa';
import { duration, wonShort } from '../../core/format';
import { GOLD, isGold, pendingGold, WALL } from '../../core/garlic';
import { GROW_DAYS, growthNote } from '../../core/growth';
import type { Habit } from '../../core/model';
import { nextTank, tankAt, tankItemOf } from '../../core/tank';
import { formatKorean } from '../../lib/date';
import { useStore } from '../../state/Store';
import { Btn } from '../../ui/Button';
import { Buddy, buddyOf } from '../../ui/buddy';
import { DayBoard } from '../../ui/DayBoard';
import { Face } from '../../ui/Face';
import { GrowBuddy } from '../../ui/GrowBuddy';
import { HabitChips } from '../../ui/HabitChips';
import { Icon } from '../../ui/Icon';
import { phaseOf, Pond } from '../../ui/Pond';
import { IconTile, Row } from '../../ui/Row';
import { Sheet } from '../../ui/Sheet';
import { T } from '../../ui/T';
import { TankGlyph, TankLayer } from '../../ui/Tank';
import { c, MAX_W, night as N, r } from '../../ui/tokens';

const native = Platform.OS !== 'web';

/** 두 번째 100일부터: 수조는 이미 다 찼으니 선물 날마다 한마디 */
const AGAIN_LINE: Record<number, string> = {
  1: '첫 칸을 채웠어요. 시작이 제일 어려운 거 알죠?',
  3: '사흘 몫을 채웠어요. 조금씩 익숙해지고 있어요.',
  7: '일주일 몫을 채웠어요. 한 주를 통째로 해낸 거예요.',
  14: '두 주 몫을 채웠어요. 꾸준함이 보여요.',
  30: '한 달 몫, 30칸을 채웠어요.',
  50: '절반을 넘었어요. 여기까지 온 거 진짜 대단해요.',
  100: '100칸을 다 채웠어요. 졸업 축하해요!',
};

export default function Home() {
  const { loaded, habits, active, stats, data, today, mark, markSeen, markCelebrated, setActive } = useStore();
  const { width: winW } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [slipOpen, setSlipOpen] = useState(false);
  const [party, setParty] = useState<{ n: number; keys: string[] } | null>(null);
  const plus = useRef(new Animated.Value(0)).current;
  /** 성장 줄 글자: 오늘도 참았어 직후엔 우파가 다 자란 뒤에 새로 나타난다 */
  const note = useRef(new Animated.Value(1)).current;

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
  const say = growSays(st, habit.kind, habit.buddy, phase);
  const seen = data.seen[habit.id] ?? st.garlic;
  const album = () => router.navigate({ pathname: '/album', params: { id: habit.id } });
  const left = Math.max(0, WALL * st.season - st.garlic);
  const next = nextTank(st.garlic);
  /** 축하 시트의 새 물건 (두 번째 100일부터는 없음: 수조가 이미 다 참) */
  const gift = party && party.n <= WALL ? tankItemOf(party.n) : undefined;
  const sheetW = width - 48;

  const keep = () => {
    const n = st.garlic + 1;
    mark(habit.id, today, 'kept');
    plus.setValue(0);
    Animated.timing(plus, { toValue: 1, duration: 1100, useNativeDriver: native }).start();
    if (n <= GROW_DAYS) note.setValue(0);
    if (isGold(n)) {
      const { keys } = pendingGold(habit.id, n, data.celebrated);
      // 우파가 다 자라는 걸 본 다음에 수조 선물
      if (keys.length) setTimeout(() => setParty({ n, keys }), 1500);
    }
  };
  const closeParty = () => {
    if (party) markCelebrated(party.keys);
    setParty(null);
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
              scene={<TankLayer key={habit.id} buddy={b} width={cardW} height={cardH} phase={phase} kept={st.garlic} from={Math.min(seen, st.garlic)} />}
              art={(F) => (
                <GrowBuddy
                  key={habit.id}
                  buddy={habit.buddy}
                  day={st.garlic}
                  from={Math.min(seen, st.garlic)}
                  size={F}
                  onGrown={() => Animated.timing(note, { toValue: 1, duration: 420, useNativeDriver: native }).start()}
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
                  {st.filled >= WALL ? '100일 졸업!' : `100일까지 ${left}일`}
                  {st.season > 1 ? ` · ${st.season}번째 100일` : ''}
                </T>
                <View style={s.nextRow} accessibilityLabel={next ? `${next.item.day}일째 수조에 ${next.item.name}` : '수조 완성'}>
                  <TankGlyph id={next ? next.item.id : 'clam'} size={16} color={dark ? N.text : b.ink} />
                  <T v="captionStrong" color={dark ? N.text : b.ink} numberOfLines={1}>
                    {!next ? '수조 완성' : st.pending && next.left === 1 ? `오늘 참으면 ${next.item.name}!` : `${next.left}일 뒤 수조에 ${next.item.name}`}
                  </T>
                </View>
              </View>
            </Pond>
          </View>

          <View style={s.actionsWrap}>
            {st.pending ? (
              <View style={s.actions}>
                <Btn title="했어" kind="secondary" onPress={() => setSlipOpen(true)} style={{ flex: 1 }} label="오늘 했어요" />
                <Btn title="오늘도 참았어" onPress={keep} style={{ flex: 2.2 }} />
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

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${say.title}. ${say.sub}. 성장 앨범 보기`}
            onPress={album}
            style={({ pressed }) => [s.grow, { backgroundColor: pressed ? c.fill : c.bg }]}
          >
            <View style={[s.growIcon, { backgroundColor: b.tint }]}>
              <Icon name="sparkle" size={18} color={b.ink} stroke={2} />
            </View>
            <Animated.View style={{ flex: 1, opacity: note.interpolate({ inputRange: [0, 1], outputRange: [0.25, 1] }), transform: [{ translateY: note.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }) }] }}>
              <T v="calloutStrong" numberOfLines={1}>
                {say.title}
              </T>
              <T v="caption" color={c.ink2} style={{ marginTop: 1 }} numberOfLines={1}>
                {say.sub}
              </T>
            </Animated.View>
            <T v="captionStrong" color={b.ink}>
              성장 앨범
            </T>
            <Icon name="chevronRight" size={16} color={b.ink} stroke={2.2} />
          </Pressable>

          <View style={s.stats}>
            <Stat label="연속" value={`${st.streak}일`} />
            <View style={s.vline} />
            {habit.perDay > 0 ? (
              <Stat label="아낀 돈" value={wonShort(st.savedMoney)} />
            ) : habit.minutes > 0 ? (
              <Stat label="아낀 시간" value={duration(st.savedMinutes)} />
            ) : (
              <Stat label="수조" value={`${tankAt(st.garlic).length}/7`} />
            )}
            <View style={s.vline} />
            <Stat label="최고 기록" value={`${st.best}일`} />
          </View>

          <View style={s.section}>
            <View style={s.sectionHead}>
              <T v="title3">100일 채우기</T>
              <T v="callout" color={c.ink3} style={{ fontVariant: ['tabular-nums'] }}>
                {st.filled} / {WALL}
              </T>
            </View>
            <DayBoard key={`${habit.id}-${st.season}`} buddy={b} filled={st.filled} today={st.pending} arriveFrom={seen - (st.season - 1) * WALL} onArrived={onArrived} />
            <View style={s.legend}>
              <View style={s.legendItem}>
                <View style={[s.legendDot, { backgroundColor: b.deep }]} />
                <T v="caption" color={c.ink3}>
                  참은 날
                </T>
              </View>
              <View style={s.legendItem}>
                <TankGlyph id="shell" size={15} color={c.ink3} cut={c.bg} />
                <T v="caption" color={c.ink3}>
                  수조 선물 {GOLD.join('·')}일
                </T>
              </View>
            </View>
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
            <Row left={<Face buddy={b} size={40} />} title="우파에게 털어놓기" sub="오늘 있었던 일, 그냥 말해도 돼요" onPress={() => router.navigate('/upa')} />
          </View>
        </View>
      </ScrollView>

      <Sheet open={slipOpen} onClose={() => setSlipOpen(false)}>
        <View style={{ alignItems: 'center' }}>
          <View style={[s.sheetArt, { backgroundColor: b.tint }]}>
            <GrowBuddy buddy={habit.buddy} day={st.garlic} size={148} />
          </View>
          <T v="title2" align="center" style={{ marginTop: 16 }}>
            괜찮아요, 그럴 수 있어요
          </T>
          <T v="callout" color={c.ink2} align="center" style={{ marginTop: 8 }}>
            오늘 칸만 비워 둘게요.{'\n'}참은 {st.garlic}일도, 자란 모습도 그대로예요.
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
            {/* 수조를 한 번 더 크게: 새 물건이 톡, 우파는 어제 모습에서 오늘 모습으로 */}
            <Pond
              buddy={b}
              width={sheetW}
              height={Math.round(sheetW * 0.6)}
              radius={24}
              scene={<TankLayer buddy={b} width={sheetW} height={Math.round(sheetW * 0.6)} kept={party.n} from={gift ? party.n - 1 : undefined} delay={650} />}
              art={(F) => <GrowBuddy buddy={habit.buddy} day={party.n} from={party.n - 1} size={F} duration={1300} />}
            />
            <T v="captionStrong" color={b.ink} style={{ marginTop: 16 }}>
              {party.n}일째
            </T>
            <T v="title1" align="center" style={{ marginTop: 2 }}>
              {gift ? gift.head : '수조가 오늘도 반짝여요'}
            </T>
            <T v="callout" color={c.ink2} align="center" style={{ marginTop: 6 }}>
              {gift?.line ?? AGAIN_LINE[((party.n - 1) % WALL) + 1] ?? '오늘도 한 칸 채웠어요.'}
            </T>
            {party.n <= GROW_DAYS ? (
              <View style={[s.growPill, { backgroundColor: b.tint }]}>
                <Icon name="sparkle" size={15} color={b.ink} stroke={2} />
                <T v="captionStrong" color={b.ink}>
                  {growthNote(party.n, habit.buddy)}
                </T>
              </View>
            ) : null}
            <Btn title="고마워" onPress={closeParty} style={{ marginTop: 24, alignSelf: 'stretch' }} />
            <Btn
              title="성장 앨범 보기"
              kind="text"
              size="md"
              onPress={() => {
                closeParty();
                album();
              }}
              style={{ marginTop: 4 }}
            />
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
          {slip ? (habit.kind === 'alcohol' ? '오늘은 해장 모드예요' : '오늘 칸은 비워 둘게요') : '오늘 칸 채웠어요'}
        </T>
        <T v="caption" color={c.ink2} style={{ marginTop: 1 }}>
          {slip ? '참은 날은 그대로예요. 내일 다시 채워요' : '내일도 같이 해요'}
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
  grow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 16, marginTop: 12, paddingLeft: 12, paddingRight: 14, paddingVertical: 12, borderRadius: r.lg, borderWidth: 1, borderColor: c.line },
  growIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  growPill: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14, paddingHorizontal: 12, paddingVertical: 7, borderRadius: r.pill },
  stats: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginTop: 12, paddingVertical: 16, borderRadius: r.lg, backgroundColor: c.fill },
  vline: { width: StyleSheet.hairlineWidth, height: 28, backgroundColor: '#D9D9E0' },
  section: { paddingHorizontal: 20, paddingTop: 30 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 16 },
  legend: { flexDirection: 'row', gap: 16, marginTop: 14 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  rows: { marginHorizontal: 16, marginTop: 28, borderRadius: r.lg, backgroundColor: c.fill, overflow: 'hidden' },
  rowLine: { height: StyleSheet.hairlineWidth, backgroundColor: '#DEDEE5', marginLeft: 74 },
  sheetArt: { width: 168, height: 168, borderRadius: 84, alignItems: 'center', justifyContent: 'center' },
});
