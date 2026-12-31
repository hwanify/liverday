import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useAiChat } from '../features/coach/access';
import { AI_PER_DAY, checkWho, Why } from '../features/coach/client';
import { Btn } from '../ui/Button';
import { Page } from '../ui/Page';
import { FONT_CAP } from '../ui/fontScale';
import { T } from '../ui/T';
import { c, f, r } from '../ui/tokens';

/** 켜기 전에 꼭 보여 주는 것 (무엇이 어디로 가는지) */
const KNOW: { h: string; d: string }[] = [
  { h: '사람이 아니라 AI예요', d: 'Anthropic의 Claude가 답을 만들어요. 틀릴 수 있고, 상담이나 진료를 대신하지 않아요.' },
  { h: '보내는 것', d: '켠 뒤에 나눈 대화 중 최근 10개, 습관 이름, 참은 날 수. 기분과 메모는 보내지 않아요.' },
  { h: '보내는 곳', d: '우리 서버를 거쳐 미국에 있는 Anthropic으로 가요. 우리 서버는 대화를 저장하지 않아요. Anthropic은 보통 30일 안에 지우고, AI 학습에 쓰지 않아요.' },
];

const CODE_FAIL: Record<Why, string> = {
  not_pro: '맞지 않는 코드예요. 다시 확인해 주세요.',
  limit: '오늘 횟수를 다 쓴 코드예요. 내일 다시 해 주세요.',
  slow: '조금 천천히 다시 눌러 주세요.',
  net: '연결이 잘 안 돼요. 잠시 뒤 다시 해 주세요.',
};

/** 루파와 AI 대화: 소개 → (구독 또는 코드) → 알고 켜기 → 끄기 */
export default function AiChat() {
  const ai = useAiChat();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [left, setLeft] = useState<number | null>(null);

  const back = () => (router.canGoBack() ? router.back() : router.replace('/upa'));

  const { on, who } = ai;
  useEffect(() => {
    if (!on) return;
    let here = true;
    who()
      .then(checkWho)
      .then((x) => here && setLeft(x.ok ? x.left : null));
    return () => {
      here = false;
    };
  }, [on, who]);

  if (!ai.live) return <Redirect href="/upa" />;
  if (!ai.ready) return <View style={{ flex: 1, backgroundColor: c.bg }} />;

  async function useCode() {
    const v = code.trim();
    if (!v || busy) return;
    setBusy(true);
    const x = await checkWho({ pass: v });
    setBusy(false);
    if (!x.ok) return setMsg(CODE_FAIL[x.why]);
    setMsg(null);
    await ai.setPass(v);
  }

  async function turnOn() {
    await ai.setOn(true);
    back();
  }

  /** 자격은 있고 아직 안 켠 사람: 무엇이 어디로 가는지부터 바로 보이게 */
  const asking = ai.member && !ai.on;
  const bottom = ai.on ? (
    <Btn title="루파랑 이야기하기" onPress={back} />
  ) : ai.member ? (
    <>
      <Btn title="동의하고 켜기" onPress={turnOn} />
      <T v="caption" color={c.ink3} align="center" style={{ marginTop: 10 }}>
        켜지 않아도 루파와 고르는 대화는 그대로 쓸 수 있어요
      </T>
    </>
  ) : ai.selling ? (
    <Btn title="Pro로 시작하기" onPress={() => router.push('/paywall?from=coach')} />
  ) : undefined;

  return (
    <Page onBack={back} title={ai.on ? 'AI 대화' : undefined} bottom={bottom}>
      <View style={s.pad}>
        <T v="title1">
          {ai.on ? 'AI 대화가 켜져 있어요' : asking ? 'AI 대화를 켤까요?' : '루파랑 이야기해요'}
        </T>
        {ai.on && left !== null ? (
          <T v="body" color={c.ink2} style={{ marginTop: 6 }}>
            오늘 {left}번 더 얘기할 수 있어요
          </T>
        ) : null}

        {!ai.on && !asking ? (
          <T v="body" color={c.ink2} style={{ marginTop: 6 }}>
            하고 싶은 말을 그대로 적으면 루파가 답해요. 하루 {AI_PER_DAY}번까지예요.
          </T>
        ) : null}

        {!ai.member && ai.codes ? (
          <View style={s.card}>
            <T v="title3">테스트 코드가 있나요?</T>
            <T v="caption" color={c.ink3} style={{ marginTop: 2 }}>
              Pro 구독은 앱 출시와 함께 열려요. 받은 코드가 있으면 지금 써 볼 수 있어요.
            </T>
            <View style={s.codeRow}>
              <TextInput maxFontSizeMultiplier={FONT_CAP}
                value={code}
                onChangeText={(v) => {
                  setCode(v);
                  setMsg(null);
                }}
                placeholder="코드"
                placeholderTextColor={c.ink3}
                style={s.input}
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={60}
                onSubmitEditing={useCode}
                accessibilityLabel="테스트 코드"
              />
              <Btn title="확인" size="md" onPress={useCode} disabled={!code.trim()} busy={busy} />
            </View>
            {msg ? (
              <T v="captionStrong" color={c.warmInk} style={{ marginTop: 8 }} accessibilityLiveRegion="polite">
                {msg}
              </T>
            ) : null}
          </View>
        ) : null}

        <View style={s.card}>
          <T v="title3">{ai.on ? '알아 두세요' : '켜기 전에 알아 두세요'}</T>
          <View style={{ gap: 12, marginTop: 12 }}>
            {[...KNOW, { h: '신고', d: '루파의 답이 이상하면 답 아래 ‘신고’를 눌러 주세요. 루파의 그 답만 개발자에게 가고, 내가 쓴 말은 가지 않아요.' }].map((k) => (
              <View key={k.h}>
                <T v="calloutStrong">{k.h}</T>
                <T v="callout" color={c.ink2} style={{ marginTop: 1 }}>
                  {k.d}
                </T>
              </View>
            ))}
          </View>
          <Pressable accessibilityRole="link" onPress={() => router.push('/legal/privacy')} hitSlop={8} style={{ marginTop: 14, alignSelf: 'flex-start' }}>
            <T v="captionStrong" color={c.ink2} style={{ textDecorationLine: 'underline' }}>
              개인정보처리방침 보기
            </T>
          </Pressable>
        </View>

        {ai.on ? <Btn kind="text" size="md" title="AI 대화 끄기" onPress={() => ai.setOn(false)} style={{ marginTop: 12 }} /> : null}
        {ai.pass && !ai.on ? <Btn kind="text" size="md" title="코드 지우기" onPress={() => ai.setPass(null)} style={{ marginTop: 12 }} /> : null}
      </View>
    </Page>
  );
}

const s = StyleSheet.create({
  pad: { paddingHorizontal: 24 },
  card: { marginTop: 34 },
  codeRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  input: { flex: 1, minWidth: 0, height: 48, borderRadius: r.md, backgroundColor: c.fill, paddingHorizontal: 14, fontFamily: f.regular, fontSize: 16, color: c.ink, outlineStyle: 'none' } as object,
});
