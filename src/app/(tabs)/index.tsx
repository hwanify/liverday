import { Redirect, router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { duration, wonSay } from '../../core/format';
import { HabitStats, isGold, waitingGifts, WALL } from '../../core/garlic';
import { guestOn, metGuests } from '../../core/guest';
import type { Habit } from '../../core/model';
import { nextGift, seedOf, tankAt, tankSays } from '../../core/tank';
import { GiftSheet } from '../../features/gifts/GiftSheet';
import { GuestSheet } from '../../features/guests/GuestSheet';
import { formatKorean } from '../../lib/date';
import { useStore } from '../../state/Store';
import { Btn } from '../../ui/Button';
import { buddyOf } from '../../ui/buddy';
import { GuestSwim } from '../../ui/Guest';
import { HabitTabs } from '../../ui/HabitTabs';
import { Icon } from '../../ui/Icon';
import { phaseOf, Pond } from '../../ui/Pond';
import { Sheet } from '../../ui/Sheet';
import { T } from '../../ui/T';
import { TAB_H } from '../../ui/TabBar';
import { GiftBubble, TankLayer } from '../../ui/Tank';
import { c, MAX_W } from '../../ui/tokens';
import { WornBuddy } from '../../ui/Wear';

const native = Platform.OS !== 'web';

/** 숫자와 한마디, 버튼과 두 갈래의 높이. 작은 폰에서는 줄여서 버튼이 늘 화면 안에 있게 */
const TALL = { count: 150, act: 138 };
const SHORT = { count: 112, act: 122 };

/** 홈: 숫자 하나 · 수조 하나 · 할 일 하나. 나머지는 다른 탭에 있다 (docs/v13/CLEAN.md) */
export default function Home() {
  const { loaded, habits, active, stats, data, today, mark, markSeen, markCelebrated, setActive } = useStore();
  const { width: winW, height: winH } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [slipOpen, setSlipOpen] = useState(false);
  /** 열고 있는 선물 */
  const [sheetAt, setSheet] = useState<{ id: string; n: number } | null>(null);
  /** 시트가 열려 있는 동안 홈 수조엔 n일 선물부터 숨겨 두고, 닫으면(open) 톡 나타나게 */
  const [gate, setGate] = useState<{ id: string; n: number; open: boolean } | null>(null);
  /** 오늘 막 온 손님(헤엄쳐 들어오는 중) · 손님 책 */
  const [came, setCame] = useState('');
  /** 숫자와 한마디가 실제로 차지한 높이: 글자를 키운 폰에서는 그만큼 수조를 줄인다 */
  const [countH, setCountH] = useState(0);
  const [guests, setGuests] = useState(false);
  const pop = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // 상자가 열리기 전에 다른 탭으로 가면 거기서 튀어나오지 않게. 선물은 수조에 그대로 떠 있다
  useFocusEffect(useCallback(() => () => clearTimeout(timer.current), []));

  const habit = active;
  const st = habit ? stats[habit.id] : null;

  // 새로 생긴 물건이 톡 나타난 다음에 '본 것'으로
  const id = habit?.id;
  const kept = st?.garlic;
  const last = id ? data.seen[id] : undefined;
  useEffect(() => {
    if (id === undefined || kept === undefined || last === kept) return;
    const t = setTimeout(() => markSeen(id, kept), 1800);
    return () => clearTimeout(t);
  }, [id, kept, last, markSeen]);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  if (!habit || !st) return <Redirect href="/onboarding" />;

  const b = buddyOf(habit);
  const W = Math.min(winW, MAX_W);
  // 화면에 딱 맞게: 남는 높이를 수조가 채운다
  const room = winH - insets.top - 8 - 44 - TAB_H - 1 - Math.max(insets.bottom, 8);
  const small = room < W * 0.62 + TALL.count + TALL.act;
  const size = small ? SHORT : TALL;
  const H = Math.round(Math.max(W * 0.5, Math.min(W * 1.05, room - Math.max(size.count, countH) - size.act)));
  const phase = phaseOf(new Date().getHours());
  const dark = phase === 'night';
  const seen = last ?? st.garlic;
  const seed = seedOf(habit);
  /** 와 있는데 안 연 선물. 수조에는 연 것까지만 보인다 */
  const waiting = waitingGifts(habit.id, st.garlic, data.celebrated);
  const sheet = sheetAt && sheetAt.id === habit.id ? sheetAt : null;
  const g = gate && gate.id === habit.id ? gate : null;
  const opened = waiting.length ? waiting[0] - 1 : st.garlic;
  const heroKept = g && !g.open ? Math.min(opened, g.n - 1) : opened;
  const heroFrom = g?.open ? g.n - 1 : Math.min(seen, opened);
  const delay = g?.open ? 450 : 1200;
  // 오늘의 손님: 오늘 참았다고 누르면 말없이 들어와서 하루 놀다 간다 (누가 왔다고 알리지 않는다)
  const guest = st.todayMark === 'kept' ? guestOn(seed, st.garlic) : null;
  const spot = tankAt(seed, heroKept).some((t) => t.id === 'rjelly') ? { x: 0.6, y: 0.17, size: 0.2 } : { x: 0.8, y: 0.17, size: 0.24 };

  const keep = () => {
    const n = st.garlic + 1;
    setCame(`${habit.id}#${n}`);
    mark(habit.id, today, 'kept');
    pop.setValue(0);
    Animated.timing(pop, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: native }).start();
    if (!isGold(n)) return;
    // 선물 날: 숫자가 오른 다음에 상자가 열린다. 못 연 선물이 밀려 있으면 오래된 것부터
    const first = n <= WALL ? waitingGifts(habit.id, n, data.celebrated)[0] : data.celebrated.includes(`${habit.id}#${n}`) ? undefined : n;
    if (first !== undefined) timer.current = setTimeout(() => openGift(first), 1300);
  };
  const openGift = (n: number) => {
    if (n <= WALL) setGate({ id: habit.id, n, open: false });
    setSheet({ id: habit.id, n });
  };
  const closeGift = () => {
    if (sheet) markCelebrated([`${sheet.id}#${sheet.n}`]);
    setSheet(null);
    setGate((x) => (x ? { ...x, open: true } : x));
    // 100일째 선물을 열었으면 100일을 채운 날 화면으로
    if (sheet?.n === WALL) router.push(`/hundred?h=${encodeURIComponent(sheet.id)}`);
  };
  const nextGiftBox = () => {
    if (!sheet) return;
    const next = waiting.find((n) => n > sheet.n) ?? waiting.find((n) => n !== sheet.n);
    markCelebrated([`${sheet.id}#${sheet.n}`]);
    if (next === undefined) closeGift();
    else setSheet({ ...sheet, n: next });
  };
  const undo = () => {
    clearTimeout(timer.current);
    mark(habit.id, today, null);
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={{ alignItems: 'center' }} showsVerticalScrollIndicator={false}>
        <View style={{ width: W, paddingTop: insets.top + 8 }}>
          <View style={s.top}>
            <View style={{ flex: 1 }}>
              <HabitTabs
                habits={habits}
                activeId={habit.id}
                onPick={setActive}
                dots={habits.filter((h) => h.id !== habit.id && waitingGifts(h.id, stats[h.id].garlic, data.celebrated).length > 0).map((h) => h.id)}
              />
            </View>
            {st.garlic > 0 ? (
              <Pressable accessibilityRole="button" accessibilityLabel="수조 그림 보내기" onPress={() => router.push(`/card?h=${encodeURIComponent(habit.id)}`)} hitSlop={6} style={({ pressed }) => [s.share, pressed && { opacity: 0.5 }]}>
                <Icon name="share" size={22} color={c.ink3} />
              </Pressable>
            ) : null}
          </View>

          <View onLayout={(e) => setCountH(Math.ceil(e.nativeEvent.layout.height))} style={[s.count, { minHeight: size.count }]}>
            <Animated.View style={[s.number, { transform: [{ scale: pop.interpolate({ inputRange: [0, 0.4, 1], outputRange: [1, 1.09, 1] }) }] }]}>
              <T v="hero" style={small ? s.numberSmall : null}>
                {st.garlic}
              </T>
              <T v={small ? 'title1' : 'display'} style={{ marginLeft: 5, marginBottom: small ? 8 : 7 }}>
                일
              </T>
            </Animated.View>
            <T v="body" color={c.ink2}>
              {homeLine(habit, st, waiting.length > 0)}
            </T>
          </View>

          <Pond
            buddy={b}
            width={W}
            height={H}
            phase={phase}
            label={tankSays(b.name, seed, heroKept)}
            scene={<TankLayer key={habit.id} buddy={b} seed={seed} width={W} height={H} phase={phase} kept={heroKept} from={heroFrom} delay={delay} />}
            art={(F) => <WornBuddy key={habit.id} buddy={b} size={F} wear={tankAt(seed, heroKept).filter((t) => t.kind === 'wear')} from={heroFrom} delay={delay} dark={dark} />}
          >
            {guest ? (
              <GuestSwim
                key={`${habit.id}#${st.garlic}`}
                id={guest.id}
                label={`${guest.name} 보기`}
                x={W * spot.x}
                y={H * spot.y}
                size={Math.round(W * spot.size * (guest.rarity === 'epic' ? 1.18 : 1))}
                epic={guest.rarity === 'epic'}
                dark={dark}
                enter={came === `${habit.id}#${st.garlic}`}
                onPress={() => setGuests(true)}
              />
            ) : null}
            {waiting.length && !sheet ? (
              <View style={{ position: 'absolute', left: W * 0.12, top: H * 0.2 }}>
                <GiftBubble size={92} color={b.deep} dark={dark} count={waiting.length} onPress={() => openGift(waiting[0])} />
              </View>
            ) : null}
          </Pond>

          <View style={[s.act, small && { paddingTop: 10, paddingBottom: 2 }]}>
            {st.pending ? (
              <Btn title={st.garlic === 0 ? '오늘 참았어' : '오늘도 참았어'} onPress={keep} />
            ) : (
              <View style={s.done} accessibilityLiveRegion="polite">
                <T v="button">{!st.todayMark ? `${formatKorean(habit.startDate)}부터 시작해요` : st.todayMark === 'slip' ? '오늘은 했어요' : '오늘도 참았어요'}</T>
                {st.todayMark === 'slip' ? (
                  <T v="callout" color={c.ink2}>
                    {st.garlic ? '참은 날은 그대로예요' : '내일 다시 시작하면 돼요'}
                  </T>
                ) : null}
              </View>
            )}
            <View style={s.links}>
              {st.pending ? <Link title="오늘은 했어" onPress={() => setSlipOpen(true)} /> : st.todayMark ? <Link title="되돌리기" label="오늘 기록 되돌리기" onPress={undo} /> : null}
              <Link title="참기 힘들어" onPress={() => router.push('/sos')} />
            </View>
          </View>
        </View>
      </ScrollView>

      <Sheet open={slipOpen} onClose={() => setSlipOpen(false)}>
        <T v="title1">그럴 수 있어요</T>
        <T v="body" color={c.ink2} style={{ marginTop: 8 }}>
          {st.garlic ? `참은 ${st.garlic}일은 그대로 남아요. 내일 다시 이어 가면 돼요.` : '내일 다시 시작하면 돼요.'}
        </T>
        <View style={{ marginTop: 24 }}>
          <Btn
            title="오늘은 했어"
            onPress={() => {
              setSlipOpen(false);
              mark(habit.id, today, 'slip');
            }}
          />
          <Btn title="취소" kind="text" size="md" onPress={() => setSlipOpen(false)} style={{ marginTop: 4 }} />
        </View>
      </Sheet>

      <GuestSheet open={guests} met={metGuests(seed, st.garlic)} today={guest?.id ?? null} onClose={() => setGuests(false)} />

      <GiftSheet buddy={b} seed={seed} n={sheet?.n ?? null} more={sheet ? waiting.filter((n) => n !== sheet.n).length : 0} width={W} onClose={closeGift} onNext={nextGiftBox} />
    </View>
  );
}

/** 숫자 아래 한마디. 지금 제일 알고 싶은 것 하나만 */
function homeLine(habit: Habit, st: HabitStats, box: boolean): string {
  if (box) return '선물이 와 있어요. 상자를 눌러 보세요.';
  if (st.garlic === 0) {
    const gain = habit.perDay > 0 ? wonSay(habit.perDay * WALL) : habit.minutes > 0 ? duration(habit.minutes * WALL) : null;
    return gain ? `100일이면 ${gain}을 아껴요.` : '오늘부터 100일이에요.';
  }
  if (st.filled >= WALL) return '100일을 다 채웠어요!';
  if (st.pending && nextGift(st.garlic)?.left === 1) return '오늘 참으면 선물이 와요.';
  const left = WALL * st.season - st.garlic;
  return `참았어요. ${st.season > 1 ? `${st.season}번째 ` : ''}100일까지 ${left}일 남았어요.`;
}

function Link({ title, label, onPress }: { title: string; label?: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label ?? title} onPress={onPress} style={({ pressed }) => [s.link, pressed && { opacity: 0.5 }]}>
      <T v="bodyStrong" color={c.ink2}>
        {title}
      </T>
    </Pressable>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center' },
  share: { width: 44, height: 44, marginRight: 12, alignItems: 'center', justifyContent: 'center' },
  count: { paddingHorizontal: 24 },
  number: { flexDirection: 'row', alignItems: 'flex-end', alignSelf: 'flex-start', marginLeft: -3, transformOrigin: 'left bottom' },
  numberSmall: { fontSize: 66, lineHeight: 74, letterSpacing: -3 },
  act: { paddingHorizontal: 24, paddingTop: 18, paddingBottom: 10 },
  done: { minHeight: 58, alignItems: 'center', justifyContent: 'center' },
  links: { flexDirection: 'row', marginTop: 4 },
  link: { flex: 1, height: 48, alignItems: 'center', justifyContent: 'center' },
});
