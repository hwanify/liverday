import { Redirect, router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Image, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { duration, won, wonShort } from '../../core/format';
import { isGold, waitingGifts, WALL } from '../../core/garlic';
import { Guest, GUEST_RARITY, guestOn, knockLine, metGuests } from '../../core/guest';
import type { Habit } from '../../core/model';
import { nextGift, seedOf, tankAt } from '../../core/tank';
import { GiftSheet } from '../../features/gifts/GiftSheet';
import { GuestSheet } from '../../features/guests/GuestSheet';
import { formatKorean } from '../../lib/date';
import { useStore } from '../../state/Store';
import { Btn } from '../../ui/Button';
import { Buddy, buddyOf } from '../../ui/buddy';
import { GiftRoad } from '../../ui/GiftRoad';
import { GuestArt, GuestSwim, Knock } from '../../ui/Guest';
import { WornBuddy } from '../../ui/Wear';
import { Face } from '../../ui/Face';
import { HabitChips } from '../../ui/HabitChips';
import { Icon } from '../../ui/Icon';
import { phaseOf, Pond } from '../../ui/Pond';
import { IconTile, Row } from '../../ui/Row';
import { Sheet } from '../../ui/Sheet';
import { T } from '../../ui/T';
import { GiftBubble, TankGlyph, TankLayer } from '../../ui/Tank';
import { c, MAX_W, night as N, r } from '../../ui/tokens';

const native = Platform.OS !== 'web';

export default function Home() {
  const { loaded, habits, active, stats, data, today, mark, markSeen, markCelebrated, setActive } = useStore();
  const { width: winW } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [slipOpen, setSlipOpen] = useState(false);
  /** 선물 시트: 여는 중(look=false)이거나 받은 걸 다시 보는 중(look=true) */
  const [sheetAt, setSheet] = useState<{ id: string; n: number; look: boolean } | null>(null);
  /** 시트가 열려 있는 동안 홈 수조엔 n일 선물부터 숨겨 두고, 닫으면(open) 톡 나타나게 */
  const [gate, setGate] = useState<{ id: string; n: number; open: boolean } | null>(null);
  /** 오늘 막 온 손님(헤엄쳐 들어오는 중) · 손님 책 · 똑똑 말풍선을 눌러 본 날 */
  const [came, setCame] = useState('');
  const [guests, setGuests] = useState(false);
  const [asked, setAsked] = useState('');
  const plus = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // 상자가 열리기 전에 다른 탭으로 가면 거기서 튀어나오지 않게. 선물은 수조에 그대로 떠 있다
  useFocusEffect(useCallback(() => () => clearTimeout(timer.current), []));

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
  const seed = seedOf(habit);
  /** 와 있는데 안 연 선물. 수조에는 연 것까지만 보인다 */
  const waiting = waitingGifts(habit.id, st.garlic, data.celebrated);
  const sheet = sheetAt && sheetAt.id === habit.id ? sheetAt : null;
  const g = gate && gate.id === habit.id ? gate : null;
  const opened = waiting.length ? waiting[0] - 1 : st.garlic;
  const heroKept = g && !g.open ? Math.min(opened, g.n - 1) : opened;
  const heroFrom = g?.open ? g.n - 1 : Math.min(seen, opened);
  // 오늘의 손님: 오늘 참았다고 누르면 들어와서 하루 놀다 간다. 선물 날엔 선물이 대신 온다
  const guest = st.todayMark === 'kept' ? guestOn(seed, st.garlic) : null;
  const knocking = st.pending && !isGold(st.garlic + 1);
  const met = metGuests(seed, st.garlic);
  const rainbow = tankAt(seed, heroKept).some((t) => t.id === 'rjelly');
  const guestAt = guestSpot(rainbow);

  const keep = () => {
    const n = st.garlic + 1;
    setCame(`${habit.id}#${n}`);
    mark(habit.id, today, 'kept');
    plus.setValue(0);
    Animated.timing(plus, { toValue: 1, duration: 1100, useNativeDriver: native }).start();
    if (!isGold(n)) return;
    // 선물 날: 선이 다 자란 다음에 상자가 열린다. 못 연 선물이 밀려 있으면 오래된 것부터
    const first = n <= WALL ? waitingGifts(habit.id, n, data.celebrated)[0] : data.celebrated.includes(`${habit.id}#${n}`) ? undefined : n;
    if (first !== undefined) timer.current = setTimeout(() => openGift(first), 1300);
  };
  const openGift = (n: number) => {
    if (n <= WALL) setGate({ id: habit.id, n, open: false });
    setSheet({ id: habit.id, n, look: false });
  };
  const closeGift = () => {
    if (sheet && !sheet.look) markCelebrated([`${sheet.id}#${sheet.n}`]);
    setSheet(null);
    setGate((x) => (x ? { ...x, open: true } : x));
  };
  const nextGiftBox = () => {
    if (!sheet) return;
    const next = waiting.find((n) => n > sheet.n) ?? waiting.find((n) => n !== sheet.n);
    markCelebrated([`${sheet.id}#${sheet.n}`]);
    if (next === undefined) closeGift();
    else setSheet({ ...sheet, n: next });
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={{ alignItems: 'center', paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        <View style={{ width, paddingTop: insets.top + 10 }}>
          <HabitChips habits={habits} activeId={habit.id} onPick={setActive} add dots={habits.filter((h) => h.id !== habit.id && waitingGifts(h.id, stats[h.id].garlic, data.celebrated).length > 0).map((h) => h.id)} />

          <View style={s.hero}>
            <Pond
              buddy={b}
              width={cardW}
              height={cardH}
              phase={phase}
              scene={<TankLayer key={habit.id} buddy={b} seed={seed} width={cardW} height={cardH} phase={phase} kept={heroKept} from={heroFrom} delay={g?.open ? 450 : 1200} />}
              art={(F) => (
                <WornBuddy
                  key={habit.id}
                  buddy={b}
                  size={F}
                  wear={tankAt(seed, heroKept).filter((t) => t.kind === 'wear')}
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
                <View style={s.nextRow} >
                  <TankGlyph id="gift" size={16} color={dark ? N.text : b.ink} cut={dark ? N.bottom : b.tint} />
                  <T v="captionStrong" color={dark ? N.text : b.ink} numberOfLines={1}>
                    {waiting.length ? '선물이 와 있어요' : !next ? '수조 완성' : st.pending && next.left === 1 ? '오늘 깜짝 선물!' : `${next.left}일 뒤 깜짝 선물`}
                  </T>
                </View>
              </View>
              {knocking ? (
                <Knock
                  text={asked === habit.id ? '오늘 참았으면\n문 열어 줘!' : knockLine(st.garlic)}
                  label="수조 밖에 손님이 와 있어요. 오늘 참았다고 누르면 들어와요"
                  // 무지개 해파리가 오른쪽 위에 살면 그 왼쪽에서, 위로 부른다
                  from={rainbow ? 'top' : 'right'}
                  right={rainbow ? Math.round(cardW * 0.27) : 12}
                  top={Math.round(cardH * 0.07)}
                  onPress={() => setAsked(asked === habit.id ? '' : habit.id)}
                />
              ) : null}
              {guest ? (
                <GuestSwim
                  key={`${habit.id}#${st.garlic}`}
                  id={guest.id}
                  label={`${guest.ga} 놀러 왔어요. 눌러서 보기`}
                  x={cardW * guestAt.x}
                  y={cardH * guestAt.y}
                  size={Math.round(cardW * guestAt.size * (guest.rarity === 'epic' ? 1.18 : 1))}
                  epic={guest.rarity === 'epic'}
                  dark={dark}
                  enter={came === `${habit.id}#${st.garlic}`}
                  onPress={() => setGuests(true)}
                />
              ) : null}
              {waiting.length && !sheet ? (
                <View style={{ position: 'absolute', left: cardW * 0.2, bottom: cardH * 0.1 }}>
                  <GiftBubble size={84} color={b.deep} dark={dark} count={waiting.length} onPress={() => openGift(waiting[0])} />
                </View>
              ) : null}
            </Pond>
          </View>

          <View style={s.actionsWrap}>
            {st.pending ? (
              <View style={s.actions}>
                <Btn title="했어" kind="secondary" onPress={() => setSlipOpen(true)} style={{ flex: 1 }} label="오늘 했어요" />
                <Btn title={st.garlic === 0 ? '오늘 참았어' : '오늘도 참았어'} onPress={keep} style={{ flex: 2.2 }} />
              </View>
            ) : st.todayMark ? (
              <TodayDone buddy={b} habit={habit} slip={st.todayMark === 'slip'} guest={guest} gift={isGold(st.garlic)} onGuest={() => setGuests(true)} onUndo={() => {
                  clearTimeout(timer.current);
                  mark(habit.id, today, null);
                }} />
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
                <Stat label="선물" value={`${tankAt(seed, st.garlic).length}/7`} />
          )}
            <View style={s.vline} />
            <Stat label="최고 기록" value={`${st.best}일`} />
          </View>
          )}

          <View style={s.section}>
            <GiftRoad key={`${habit.id}-${st.season}`} buddy={b} seed={seed} kept={st.garlic} waiting={waiting} onPick={(n) => (waiting.includes(n) ? openGift(waiting[0]) : setSheet({ id: habit.id, n, look: true }))} filled={st.filled} pending={st.pending} arriveFrom={seen - (st.season - 1) * WALL} onArrived={onArrived} />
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
            {met.length ? (
              <>
                <View style={s.rowLine} />
                <Row
                  left={
                    <IconTile bg={c.white}>
                      <GuestArt id={met.reduce((a, x) => (x.last > a.last ? x : a)).guest.id} size={36} />
                    </IconTile>
                  }
                  title="놀러 온 손님"
                  sub={`지금까지 ${met.length}명을 만났어요`}
                  onPress={() => setGuests(true)}
                />
              </>
            ) : null}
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

      <GuestSheet open={guests} buddy={b} met={met} today={guest?.id ?? null} onClose={() => setGuests(false)} />

      <GiftSheet
        buddy={b}
        seed={seed}
        n={sheet?.n ?? null}
        look={sheet?.look}
        more={sheet && !sheet.look ? waiting.filter((n) => n !== sheet.n).length : 0}
        width={width - 48}
        onClose={closeGift}
        onNext={nextGiftBox}
      />
    </View>
  );
}

/** 손님 자리: 수조에서 늘 비는 오른쪽 위. 무지개 해파리가 사는 수조에선 그 왼쪽 */
function guestSpot(rjelly: boolean): { x: number; y: number; size: number } {
  return rjelly ? { x: 0.625, y: 0.13, size: 0.19 } : { x: 0.83, y: 0.165, size: 0.235 };
}

function TodayDone({
  buddy,
  habit,
  slip,
  guest,
  gift,
  onGuest,
  onUndo,
}: {
  buddy: Buddy;
  habit: Habit;
  slip: boolean;
  guest: Guest | null;
  gift: boolean;
  onGuest: () => void;
  onUndo: () => void;
}) {
  const sub = slip ? '참은 날은 그대로예요. 내일 다시 같이 해요' : guest ? `${guest.ga} 놀러 왔어요` : gift ? '선물 날까지 잘 왔어요' : '내일도 같이 해요';
  const rare = guest ? GUEST_RARITY[guest.rarity] : undefined;
  const text = (
    <>
      <View style={[s.doneIcon, { backgroundColor: slip ? c.white : buddy.ink }]}>
        {slip ? <Icon name="heart" size={16} color={buddy.ink} stroke={2.2} /> : <Icon name="check" size={16} color={c.white} stroke={2.6} />}
      </View>
      <View style={{ flex: 1 }}>
        <T v="calloutStrong" color={slip ? c.ink : buddy.ink}>
          {slip ? (habit.kind === 'alcohol' ? '오늘은 해장 모드예요' : '오늘은 쉬어 가는 날이에요') : '오늘도 참았어요'}
        </T>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 1 }}>
          <T v="caption" color={c.ink2}>
            {sub}
          </T>
          {rare ? (
            <T v="captionStrong" color={guest?.rarity === 'epic' ? c.goldInk : buddy.ink}>
              {' · '}
              {rare}
            </T>
          ) : null}
          {guest ? <Icon name="chevronRight" size={14} color={c.ink3} /> : null}
        </View>
      </View>
    </>
  );
  return (
    <View style={[s.doneBox, { backgroundColor: slip ? c.fill : buddy.tint }]}>
      {guest ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`오늘도 참았어요. ${sub}. 손님 보기`} onPress={onGuest} hitSlop={8} style={s.doneMain}>
          {text}
        </Pressable>
      ) : (
        <View style={s.doneMain}>{text}</View>
      )}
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
  doneMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  doneIcon: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  stats: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginTop: 12, paddingVertical: 16, borderRadius: r.lg, backgroundColor: c.fill },
  vline: { width: StyleSheet.hairlineWidth, height: 28, backgroundColor: '#D9D9E0' },
  section: { paddingHorizontal: 20, paddingTop: 22 },
  rows: { marginHorizontal: 16, marginTop: 22, borderRadius: r.lg, backgroundColor: c.fill, overflow: 'hidden' },
  rowLine: { height: StyleSheet.hairlineWidth, backgroundColor: '#DEDEE5', marginLeft: 74 },
  sheetArt: { width: 168, height: 168, borderRadius: 84, alignItems: 'center', justifyContent: 'center' },
});
