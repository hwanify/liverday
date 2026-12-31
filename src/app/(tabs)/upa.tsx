import * as Clipboard from 'expo-clipboard';
import { Redirect, router } from 'expo-router';
import { ComponentRef, Fragment, useRef, useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { duration, wonShort } from '../../core/format';
import type { HabitKind } from '../../core/habits';
import { waitingGifts } from '../../core/garlic';
import { nextGift, seedOf, tankAt } from '../../core/tank';
import { askCoach, ChatMsg, COACH_LIVE, CoachContext } from '../../features/coach/client';
import { Choice, GuideCtx, guideStep, NodeId, rootChoices, routeText } from '../../features/coach/guide';
import { CRISIS_REPLY, isCrisis } from '../../features/coach/safety';
import { FREE_PER_DAY, useCoachStore } from '../../features/coach/store';
import { usePro } from '../../features/pro/ProProvider';
import { formatKorean, toKey } from '../../lib/date';
import { useStore } from '../../state/Store';
import { Btn } from '../../ui/Button';
import { Icon } from '../../ui/Icon';
import { Page } from '../../ui/Page';
import { Buddy, buddyOf } from '../../ui/buddy';
import { Face } from '../../ui/Face';
import { T } from '../../ui/T';
import { c, f, r } from '../../ui/tokens';
import { WornBuddy } from '../../ui/Wear';

const dayOf = (at: string) => toKey(new Date(at));

/**
 * 루파와 대화.
 * 서버가 없을 때(지금): 상황을 고르면 바로 할 수 있는 걸 주는 대화(guide.ts). 횟수 제한 없음, 이 폰에만 남음.
 * 서버가 있을 때: AI 대화. 무료 하루 3번, Pro 무제한.
 */
export default function Upa() {
  const { loaded, habits, active, stats, data, today } = useStore();
  const { isPro } = usePro();
  const { ready, log, used, append, countUse, clear } = useCoachStore();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  if (!active) return <Redirect href="/onboarding" />;

  const st = stats[active.id];
  const b = buddyOf(active);
  const left = Math.max(0, FREE_PER_DAY - used);
  const locked = COACH_LIVE && !isPro && left === 0;
  const g: GuideCtx = {
    kind: active.kind,
    name: active.name,
    kept: st.garlic,
    streak: st.streak,
    saved: st.savedMoney > 0 ? wonShort(st.savedMoney) : st.savedMinutes > 0 ? duration(st.savedMinutes) : null,
    giftIn: nextGift(st.garlic)?.left ?? null,
  };
  const hello = st.comfort
    ? '어제오늘 좀 힘들었지? 괜찮아, 참은 날은 그대로야. 지금은 어때?'
    : st.garlic === 0
      ? `안녕, 나 루파야. ${active.name} 참기, 오늘부터 같이 해 보자. 지금은 어때?`
      : `안녕, 나 루파야. 우리 ${active.name} 벌써 ${st.garlic}일 참았어. 지금은 어때?`;

  /** 홈에서 쓰고 있는 것 그대로 (상자를 연 것만) */
  const boxed = waitingGifts(active.id, st.garlic, data.celebrated);
  const worn = tankAt(seedOf(active), boxed.length ? boxed[0] - 1 : st.garlic).filter((t) => t.kind === 'wear');

  const last = log[log.length - 1];
  /** 오늘 아직 말을 안 걸었으면 새로 인사하고 처음 고르기부터 */
  const fresh = !last || dayOf(last.at) !== today;
  const choices: Choice[] = COACH_LIVE
    ? fresh
      ? rootChoices(g)
      : []
    : fresh
      ? rootChoices(g)
      : last.role === 'assistant' && last.node
        ? guideStep(last.node, g).choices
        : last.crisis
          ? [{ label: '더 얘기할래', to: 'root' }]
          : rootChoices(g);

  const say = (m: Omit<ChatMsg, 'at'>) => append({ ...m, at: new Date().toISOString() });
  /** 인사는 화면에만 있다가, 말을 걸면 대화에 남는다 */
  const greet = async () => {
    if (fresh) await say({ role: 'assistant', text: hello });
  };

  async function goTo(node: NodeId) {
    setBusy(true);
    await new Promise((res) => setTimeout(res, 450));
    const step = guideStep(node, g, log.filter((m) => m.node === node).length);
    await say({ role: 'assistant', text: step.text, node, quote: step.quote });
    setBusy(false);
  }

  async function pick(x: Choice) {
    if (busy) return;
    if (COACH_LIVE) return send(x.label);
    setBusy(true);
    await greet();
    await say({ role: 'user', text: x.label });
    if (x.act === 'breathe') {
      const step = guideStep(x.to, g);
      await say({ role: 'assistant', text: step.text, node: x.to });
      setBusy(false);
      router.push('/breathe?from=chat');
      return;
    }
    await goTo(x.to);
    if (x.act === 'home') setTimeout(() => router.navigate('/'), 700);
    if (x.act === 'write') input.current?.focus();
  }

  async function send(raw: string) {
    const t = raw.trim().slice(0, 300);
    if (!t || busy || locked) return;
    setText('');
    await greet();
    const mine: ChatMsg = { role: 'user', text: t, at: new Date().toISOString() };
    await append(mine);
    if (isCrisis(t)) {
      await say({ role: 'assistant', text: CRISIS_REPLY, crisis: true });
      return;
    }
    if (!COACH_LIVE) return goTo(routeText(t, g.kind));
    setBusy(true);
    const ctx: CoachContext = { habits: habits.map((h) => h.name), focus: active!.name, garlic: st.garlic, streak: st.streak, comfort: st.comfort };
    const res = await askCoach([...log, mine], ctx);
    await say({ role: 'assistant', text: res.text, crisis: res.crisis });
    if (!res.crisis && !isPro) await countUse();
    setBusy(false);
  }

  return (
    <Page
      tab
      scroll={false}
      header={false}
      bottom={
        locked ? (
          <View style={s.locked}>
            <T v="calloutStrong" align="center">
              오늘 무료 대화 {FREE_PER_DAY}번을 다 썼어요
            </T>
            <T v="caption" color={c.ink3} align="center" style={{ marginTop: 2, marginBottom: 12 }}>
              내일 다시 3번 열려요. 참기 힘들면 ‘참기’ 탭도 있어요.
            </T>
            <Btn title="Pro로 계속 이야기하기" size="md" onPress={() => router.push('/paywall?from=coach')} />
          </View>
        ) : (
          <View style={s.inputBar}>
            <TextInput
              ref={input}
              value={text}
              onChangeText={setText}
              placeholder={COACH_LIVE ? '루파에게 말하기' : '루파에게 털어놓기'}
              placeholderTextColor={c.ink3}
              style={s.input}
              maxLength={300}
              multiline
              {...(Platform.OS === 'web' ? { rows: 1 } : null)}
              onSubmitEditing={() => send(text)}
              blurOnSubmit
              accessibilityLabel="루파에게 보낼 말"
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="보내기"
              disabled={!text.trim() || busy}
              onPress={() => send(text)}
              style={[s.send, (!text.trim() || busy) && { backgroundColor: c.mute }]}
            >
              <Icon name="arrowUp" size={20} color={c.white} stroke={2.4} />
            </Pressable>
          </View>
        )
      }
    >
      <View style={s.head}>
        <Face buddy={b} size={42} />
        <View style={{ flex: 1 }}>
          <T v="title3">루파</T>
          <T v="caption" color={c.ink3}>
            {!COACH_LIVE ? '적은 말은 이 폰에만 남아요' : isPro ? '언제든 이야기해요' : `오늘 무료 대화 ${left}번 남았어요`}
          </T>
        </View>
        {log.length ? (
          <Pressable accessibilityRole="button" accessibilityLabel="대화 지우기" onPress={clear} hitSlop={8} style={s.clear}>
            <Icon name="trash" size={20} color={c.ink3} />
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        ref={scroll}
        style={{ flex: 1 }}
        contentContainerStyle={s.list}
        keyboardShouldPersistTaps="handled"
        // 말풍선이나 고르기 버튼이 늘어날 때마다 끝까지 (작은 폰에서 버튼이 잘리지 않게)
        onContentSizeChange={() => log.length && scroll.current?.scrollToEnd({ animated: true })}
      >
        {ready && !log.length ? (
          <View style={s.hi}>
            <WornBuddy buddy={b} size={168} wear={worn} />
          </View>
        ) : null}
        {log.map((m, i) => {
          const day = dayOf(m.at);
          const newDay = i > 0 ? dayOf(log[i - 1].at) !== day : day !== today;
          return (
            <Fragment key={i}>
              {newDay ? <DayLine label={day === today ? '오늘' : formatKorean(day)} /> : null}
              <Bubble buddy={b} role={m.role} text={m.text} quote={m.quote} first={m.role === 'assistant' && (newDay || log[i - 1]?.role !== 'assistant')} />
              {m.crisis || m.node === 'call' ? <Phones kind={active.kind} /> : null}
            </Fragment>
          );
        })}
        {ready && fresh ? (
          <>
            {log.length ? <DayLine label="오늘" /> : null}
            <Bubble buddy={b} role="assistant" text={hello} first />
          </>
        ) : null}
        {busy ? <Bubble buddy={b} role="assistant" text="···" first /> : null}
        {ready && !busy && !locked && choices.length ? (
          <View style={s.choices}>
            {choices.map((x) => (
              <Pressable
                key={x.label}
                accessibilityRole="button"
                onPress={() => pick(x)}
                style={({ pressed }) => [s.choice, { borderColor: b.body }, x.act === 'breathe' && { backgroundColor: b.tint }, pressed && { backgroundColor: b.tint, opacity: 0.8 }]}
              >
                {x.act === 'breathe' ? <Icon name="wind" size={18} color={b.ink} stroke={2} /> : null}
                <T v="calloutStrong" color={b.ink}>
                  {x.label}
                </T>
              </Pressable>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </Page>
  );
}

function DayLine({ label }: { label: string }) {
  return (
    <T v="caption" color={c.ink3} align="center" style={{ marginVertical: 6 }}>
      {label}
    </T>
  );
}

function Bubble({ buddy, role, text, quote, first }: { buddy: Buddy; role: ChatMsg['role']; text: string; quote?: string; first?: boolean }) {
  const me = role === 'user';
  return (
    <View style={[s.bubbleRow, me && { justifyContent: 'flex-end' }]}>
      {!me ? <View style={s.avatarSm}>{first ? <Face buddy={buddy} size={30} /> : null}</View> : null}
      <View style={{ maxWidth: '78%', gap: 6 }}>
        <View style={[s.bubble, me ? s.mine : [s.theirs, { backgroundColor: buddy.tint }]]}>
          <T v="body" color={me ? c.white : c.ink}>
            {text}
          </T>
        </View>
        {quote ? <Quote buddy={buddy} text={quote} /> : null}
      </View>
    </View>
  );
}

/** 그대로 쓰는 말. 누르면 복사 */
function Quote({ buddy, text }: { buddy: Buddy; text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${text} 복사`}
      onPress={async () => {
        await Clipboard.setStringAsync(text).catch(() => undefined);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      style={({ pressed }) => [s.quote, { borderColor: buddy.body }, pressed && { backgroundColor: c.fill }]}
    >
      <T v="bodyStrong">“{text}”</T>
      <T v="captionStrong" color={buddy.ink} style={{ marginTop: 6 }}>
        {copied ? '복사했어요' : '눌러서 복사'}
      </T>
    </Pressable>
  );
}

function Phones({ kind }: { kind: HabitKind }) {
  const lines: [string, string, string][] = [
    ['정신건강위기상담', '1577-0199', '24시간'],
    ['자살예방상담', '109', '24시간'],
    ...(kind === 'smoking' ? ([['금연상담전화', '1544-9030', '']] as [string, string, string][]) : []),
  ];
  return (
    <View style={s.crisis}>
      <T v="calloutStrong">지금 바로 이야기할 수 있는 곳</T>
      {lines.map(([name, tel, when]) => (
        <Pressable key={tel} accessibilityRole="button" accessibilityLabel={`${name} ${tel} 전화`} onPress={() => Linking.openURL(`tel:${tel}`)} style={s.call}>
          <Icon name="phone" size={18} color={c.brandInk} />
          <T v="calloutStrong" color={c.brandInk} style={{ flex: 1 }}>
            {name} {tel}
          </T>
          <T v="caption" color={c.ink3}>
            {when}
          </T>
        </Pressable>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.line },
  clear: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  list: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 24, gap: 10 },
  hi: { width: 168, height: 168, alignSelf: 'center', marginTop: 14, marginBottom: 2 },
  bubbleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  avatarSm: { width: 30, height: 30 },
  bubble: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18 },
  theirs: { borderTopLeftRadius: 6 },
  mine: { backgroundColor: c.brand, borderTopRightRadius: 6 },
  quote: { borderWidth: 1.5, borderRadius: 18, backgroundColor: c.white, paddingHorizontal: 14, paddingVertical: 12 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4, paddingLeft: 38 },
  choice: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 15, height: 42, borderRadius: r.pill, borderWidth: 1.5, backgroundColor: c.bg },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    borderRadius: 22,
    backgroundColor: c.fill,
    paddingHorizontal: 16,
    paddingTop: 11,
    paddingBottom: 11,
    fontFamily: f.regular,
    fontSize: 16,
    color: c.ink,
    outlineStyle: 'none',
    // 웹: 한 줄로 시작해서 적은 만큼 커진다
    fieldSizing: 'content',
  } as object,
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: c.brand, alignItems: 'center', justifyContent: 'center' },
  locked: { backgroundColor: c.band, borderRadius: r.lg, padding: 16 },
  crisis: { marginLeft: 38, borderRadius: r.lg, backgroundColor: c.brandSoft, padding: 14, gap: 8 },
  call: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: c.white, borderRadius: r.md, paddingHorizontal: 12, paddingVertical: 12 },
});
