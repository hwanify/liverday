import { Redirect, router } from 'expo-router';
import { ComponentRef, useEffect, useRef, useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { askCoach, ChatMsg, COACH_LIVE, CoachContext } from '../../features/coach/client';
import { FREE_PER_DAY, useCoachStore } from '../../features/coach/store';
import { usePro } from '../../features/pro/ProProvider';
import { useStore } from '../../state/Store';
import { Btn } from '../../ui/Button';
import { Icon } from '../../ui/Icon';
import { Page } from '../../ui/Page';
import { FACE } from '../../ui/Scene';
import { T } from '../../ui/T';
import { c, f, r } from '../../ui/tokens';

/** 달곰과 대화: 무료 하루 3번, Pro 무제한. 서버 주소가 없으면 체험용 답 */
export default function Dalgom() {
  const { loaded, habits, active, stats } = useStore();
  const { isPro } = usePro();
  const { log, used, append, countUse, clear } = useCoachStore();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    const t = setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 60);
    return () => clearTimeout(t);
  }, [log.length, busy]);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  if (!active) return <Redirect href="/onboarding" />;

  const st = stats[active.id];
  const left = Math.max(0, FREE_PER_DAY - used);
  const locked = !isPro && left === 0;
  const ctx: CoachContext = { habits: habits.map((h) => h.name), focus: active.name, garlic: st.garlic, streak: st.streak, comfort: st.comfort };
  const hello = st.comfort
    ? '어제오늘 좀 힘들었지? 괜찮아, 모은 마늘은 그대로야. 털어놓고 싶은 거 있으면 말해 줘.'
    : `안녕, 나 달곰이야. 우리 마늘 ${st.garlic}알 모았어. 참기 힘들 때나 그냥 얘기하고 싶을 때 언제든 말해 줘.`;
  const starters = [
    '지금 너무 당겨',
    '오늘 참았어, 칭찬해 줘',
    '어제 못 참았어',
    habits.some((h) => h.kind === 'alcohol') ? '술자리가 생겼어' : '요즘 좀 지쳐',
  ];

  async function send(raw: string) {
    const t = raw.trim().slice(0, 300);
    if (!t || busy || locked) return;
    setText('');
    const mine: ChatMsg = { role: 'user', text: t, at: new Date().toISOString() };
    await append(mine);
    setBusy(true);
    const res = await askCoach([...log, mine], ctx);
    await append({ role: 'assistant', text: res.text, at: new Date().toISOString(), demo: res.demo, crisis: res.crisis });
    if (!res.crisis && !isPro) await countUse();
    setBusy(false);
  }

  const startedChat = log.some((m) => m.role === 'user');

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
              value={text}
              onChangeText={setText}
              placeholder="달곰에게 말하기"
              placeholderTextColor={c.ink3}
              style={s.input}
              maxLength={300}
              multiline
              onSubmitEditing={() => send(text)}
              blurOnSubmit
              accessibilityLabel="달곰에게 보낼 말"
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
        <View style={s.avatarLg}>
          <Image source={FACE} style={{ width: '100%', height: '100%' }} />
        </View>
        <View style={{ flex: 1 }}>
          <T v="title3">달곰</T>
          <T v="caption" color={c.ink3}>
            {isPro ? '언제든 이야기해요' : `오늘 무료 대화 ${left}번 남았어요`}
            {COACH_LIVE ? '' : ' · 체험판'}
          </T>
        </View>
        {log.length ? (
          <Pressable accessibilityRole="button" accessibilityLabel="대화 지우기" onPress={clear} hitSlop={8} style={s.clear}>
            <Icon name="trash" size={20} color={c.ink3} />
          </Pressable>
        ) : null}
      </View>

      <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={s.list} keyboardShouldPersistTaps="handled">
        <Bubble role="assistant" text={hello} first />
        {log.map((m, i) => (
          <View key={i} style={{ gap: 8 }}>
            <Bubble role={m.role} text={m.text} first={m.role === 'assistant' && log[i - 1]?.role !== 'assistant'} demo={m.demo} />
            {m.crisis ? <Crisis /> : null}
          </View>
        ))}
        {busy ? <Bubble role="assistant" text="···" first /> : null}
        {!startedChat && !locked ? (
          <View style={s.starters}>
            {starters.map((q) => (
              <Pressable key={q} accessibilityRole="button" onPress={() => send(q)} style={s.starter}>
                <T v="calloutStrong" color={c.brandInk}>
                  {q}
                </T>
              </Pressable>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </Page>
  );
}

function Bubble({ role, text, first, demo }: { role: ChatMsg['role']; text: string; first?: boolean; demo?: boolean }) {
  const me = role === 'user';
  return (
    <View style={[s.bubbleRow, me && { justifyContent: 'flex-end' }]}>
      {!me ? <View style={s.avatarSm}>{first ? <Image source={FACE} style={{ width: '100%', height: '100%' }} /> : null}</View> : null}
      <View style={{ maxWidth: '78%' }}>
        <View style={[s.bubble, me ? s.mine : s.theirs]}>
          <T v="body" color={me ? c.white : c.ink}>
            {text}
          </T>
        </View>
        {demo ? (
          <T v="micro" color={c.ink3} style={{ marginTop: 4, marginLeft: 4 }}>
            체험용 답이에요
          </T>
        ) : null}
      </View>
    </View>
  );
}

function Crisis() {
  return (
    <View style={s.crisis}>
      <T v="calloutStrong">지금 바로 이야기할 수 있는 곳</T>
      {[
        ['정신건강위기상담', '1577-0199'],
        ['자살예방상담', '109'],
      ].map(([name, tel]) => (
        <Pressable key={tel} accessibilityRole="button" accessibilityLabel={`${name} ${tel} 전화`} onPress={() => Linking.openURL(`tel:${tel}`)} style={s.call}>
          <Icon name="phone" size={18} color={c.brandInk} />
          <T v="calloutStrong" color={c.brandInk} style={{ flex: 1 }}>
            {name} {tel}
          </T>
          <T v="caption" color={c.ink3}>
            24시간
          </T>
        </Pressable>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.line },
  avatarLg: { width: 40, height: 40, borderRadius: 20, overflow: 'hidden', backgroundColor: '#EAF2EC' },
  clear: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  list: { paddingHorizontal: 16, paddingVertical: 16, gap: 10 },
  bubbleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  avatarSm: { width: 30, height: 30, borderRadius: 15, overflow: 'hidden', backgroundColor: 'transparent' },
  bubble: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18 },
  theirs: { backgroundColor: c.band, borderTopLeftRadius: 6 },
  mine: { backgroundColor: c.brand, borderTopRightRadius: 6 },
  starters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6, paddingLeft: 38 },
  starter: { paddingHorizontal: 14, height: 38, borderRadius: r.pill, borderWidth: 1.5, borderColor: '#CFE3D6', justifyContent: 'center', backgroundColor: c.bg },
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
  } as object,
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: c.brand, alignItems: 'center', justifyContent: 'center' },
  locked: { backgroundColor: c.band, borderRadius: r.lg, padding: 16 },
  crisis: { marginLeft: 38, borderRadius: r.lg, backgroundColor: c.brandSoft, padding: 14, gap: 8 },
  call: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: c.white, borderRadius: r.md, paddingHorizontal: 12, paddingVertical: 12 },
});
