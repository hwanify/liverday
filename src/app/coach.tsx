import { Redirect, router } from 'expo-router';
import { ComponentRef, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { LiverArt } from '../components/Liver';
import { BackLink, Button, Card, Chip, Screen } from '../components/ui';
import { askCoach, ChatMsg, COACH_LIVE } from '../features/coach/client';
import { FREE_PER_DAY, useCoachStore } from '../features/coach/store';
import { usePro } from '../features/pro/ProProvider';
import { LEVELS } from '../lib/stats';
import { colors, fonts } from '../lib/theme';
import { useAppStore } from '../state/AppStore';

const STARTERS = ['지금 술 당겨', '내일 회식 있어', '어제 마셨어', '그냥 칭찬해줘'];

/** 간 대리 코치: 무료 하루 3번, Pro 무제한. 서버 주소가 없으면 체험용 답 */
export default function Coach() {
  const { loaded, data, stats } = useAppStore();
  const { isPro } = usePro();
  const { ready, log, used, append, countUse, clear } = useCoachStore();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    const t = setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 60);
    return () => clearTimeout(t);
  }, [log.length, busy]);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  if (!data.settings || !stats) return <Redirect href="/onboarding" />;

  const left = Math.max(0, FREE_PER_DAY - used);
  const locked = !isPro && left === 0;
  const hello = stats.hangover
    ? '안녕, 나 네 간이야. 어제 좀 마셨지? 괜찮아, 같이 쉬자. 털어놓고 싶은 거 있으면 말해줘.'
    : `안녕, 나 네 간이야. 우리 ${stats.streak > 0 ? `${stats.streak}일째 쉬는 중!` : '오늘부터 다시 시작!'} 술 생각나거나 털어놓고 싶은 거 있으면 말해줘. 판단 안 할게.`;

  async function send(raw: string) {
    const t = raw.trim().slice(0, 300);
    if (!t || busy || locked || !stats) return;
    setText('');
    const mine: ChatMsg = { role: 'user', text: t, at: new Date().toISOString() };
    await append(mine);
    setBusy(true);
    const r = await askCoach([...log, mine], {
      streak: stats.streak,
      totalRestDays: stats.totalRestDays,
      hangover: stats.hangover,
      level: LEVELS[stats.level].name,
    });
    await append({ role: 'assistant', text: r.text, at: new Date().toISOString(), demo: r.demo, crisis: r.crisis });
    if (!r.crisis && !isPro) await countUse();
    setBusy(false);
  }

  const started = log.some((m) => m.role === 'user');

  return (
    <Screen tint="violet" scroll={false}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={s.head}>
          <View style={{ flex: 1 }}>
            <BackLink title="간 대리 코치" />
          </View>
          {log.length ? (
            <Pressable accessibilityRole="button" onPress={clear} hitSlop={8} style={s.clear}>
              <Text style={s.clearText}>대화 지우기</Text>
            </Pressable>
          ) : null}
        </View>

        <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ paddingVertical: 12, gap: 10 }} keyboardShouldPersistTaps="handled">
          <Bubble role="assistant" text={hello} />
          {log.map((m, i) => (
            <View key={i} style={{ gap: 8 }}>
              <Bubble role={m.role} text={m.text} />
              {m.crisis ? <CrisisCard /> : null}
            </View>
          ))}
          {busy ? <Bubble role="assistant" text="…" typing /> : null}
          {!started && ready ? (
            <View style={s.starters}>
              {STARTERS.map((q) => (
                <Chip key={q} label={q} onPress={() => send(q)} />
              ))}
            </View>
          ) : null}
        </ScrollView>

        {locked ? (
          <Card tone="dark" style={s.lock}>
            <Text style={s.lockTitle}>오늘 무료 대화 {FREE_PER_DAY}번을 다 썼어요</Text>
            <Text style={s.lockSub}>내일 다시 3번이 생겨요. Pro는 언제든 무제한이에요.</Text>
            <Button title="Pro 알아보기" onPress={() => router.push('/paywall?from=coach')} style={{ marginTop: 12 }} />
            <Pressable accessibilityRole="link" onPress={() => router.push('/help')} style={{ marginTop: 10 }}>
              <Text style={s.lockHelp}>많이 힘들면 도움 받을 곳 보기 ›</Text>
            </Pressable>
          </Card>
        ) : (
          <View style={s.inputWrap}>
            <View style={s.inputRow}>
              <TextInput
                value={text}
                onChangeText={setText}
                placeholder="간한테 말해 보세요"
                placeholderTextColor={colors.faint}
                multiline
                maxLength={300}
                style={s.input}
                accessibilityLabel="메시지"
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="보내기"
                onPress={() => send(text)}
                disabled={!text.trim() || busy}
                style={[s.send, (!text.trim() || busy) && { opacity: 0.35 }]}
              >
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
                  <Path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" />
                </Svg>
              </Pressable>
            </View>
            <Text style={s.meta}>
              {isPro ? 'Pro · 무제한' : `오늘 무료 대화 ${left}번 남았어요`}
              {COACH_LIVE ? '' : ' · 체험판: 지금은 미리 써둔 답이에요'}
            </Text>
          </View>
        )}
      </KeyboardAvoidingView>
    </Screen>
  );
}

function Bubble({ role, text, typing }: { role: 'user' | 'assistant'; text: string; typing?: boolean }) {
  if (role === 'user') {
    return (
      <View style={[s.bubble, s.user]}>
        <Text style={s.userText}>{text}</Text>
      </View>
    );
  }
  return (
    <View style={s.botRow}>
      <View style={s.avatar}>
        <LiverArt mood={2} size={30} />
      </View>
      <View style={[s.bubble, s.bot]}>
        <Text style={[s.botText, typing && { color: colors.faint, letterSpacing: 2 }]}>{text}</Text>
      </View>
    </View>
  );
}

function CrisisCard() {
  return (
    <Card style={s.crisis}>
      <Text style={s.crisisTitle}>지금 바로 전화할 수 있어요 (24시간)</Text>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
        <Button title="1577-0199" variant="primary" onPress={() => Linking.openURL('tel:15770199')} style={{ flex: 1, minHeight: 48, paddingHorizontal: 6 }} />
        <Button title="109" variant="dark" onPress={() => Linking.openURL('tel:109')} style={{ flex: 1, minHeight: 48, paddingHorizontal: 6 }} />
      </View>
    </Card>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center' },
  clear: { paddingTop: 10, paddingHorizontal: 4 },
  clearText: { fontFamily: fonts.bold, fontSize: 13, color: colors.sub },
  bubble: { maxWidth: '82%', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 12 },
  user: { alignSelf: 'flex-end', backgroundColor: colors.primary, borderBottomRightRadius: 6 },
  userText: { fontFamily: fonts.regular, fontSize: 15.5, lineHeight: 23, color: colors.white },
  botRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  bot: { backgroundColor: colors.card, borderBottomLeftRadius: 6, boxShadow: '0 4px 14px rgba(80, 40, 30, 0.06)' },
  botText: { fontFamily: fonts.regular, fontSize: 15.5, lineHeight: 23, color: colors.ink },
  starters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6, paddingLeft: 46 },
  inputWrap: { paddingTop: 8, paddingBottom: 10 },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, backgroundColor: colors.card, borderRadius: 24, padding: 6, paddingLeft: 16, boxShadow: '0 6px 20px rgba(80, 40, 30, 0.08)' },
  input: { flex: 1, minHeight: 40, maxHeight: 120, paddingVertical: 9, fontFamily: fonts.regular, fontSize: 15.5, color: colors.ink, outlineWidth: 0 },
  send: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  meta: { fontFamily: fonts.regular, fontSize: 12, color: colors.sub, textAlign: 'center', marginTop: 8 },
  lock: { marginTop: 8, marginBottom: 10 },
  lockTitle: { fontFamily: fonts.heavy, fontSize: 17, color: colors.white },
  lockSub: { fontFamily: fonts.regular, fontSize: 13.5, color: 'rgba(255,255,255,0.75)', marginTop: 4 },
  lockHelp: { fontFamily: fonts.bold, fontSize: 13.5, color: 'rgba(255,255,255,0.85)', textAlign: 'center' },
  crisis: { marginLeft: 46, borderWidth: 2, borderColor: colors.primary },
  crisisTitle: { fontFamily: fonts.heavy, fontSize: 15, color: colors.ink },
});
