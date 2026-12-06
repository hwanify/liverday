import * as Clipboard from 'expo-clipboard';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Lock } from '../../components/Lock';
import { BackLink, Button, Card, Screen, T } from '../../components/ui';
import { ProGate } from '../../features/pro/ProProvider';
import { findGuide, GUIDES, GuideStep } from '../../lib/guide';
import { colors, fonts } from '../../lib/theme';

/** 가이드 한 편. Pro 글은 첫 단계만 미리 보여주고 나머지는 ProGate 뒤에 */
export default function GuideArticle() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const g = findGuide(id);
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  if (!g) return <Redirect href="/guide" />;
  const idx = GUIDES.indexOf(g);
  const next = GUIDES[(idx + 1) % GUIDES.length];

  async function copy(text: string) {
    try {
      await Clipboard.setStringAsync(text);
      setCopied(text);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(null), 1800);
    } catch {
      setCopied(null);
    }
  }

  const full = (
    <>
      {g.steps.slice(1).map((st, i) => (
        <Step key={st.h} n={i + 2} step={st} />
      ))}
      <T variant="h2" style={{ marginTop: 22, marginLeft: 4, marginBottom: 10 }}>
        이렇게 말해봐요
      </T>
      <View style={{ gap: 10 }}>
        {g.say.map((line) => {
          const done = copied === line;
          return (
            <Pressable key={line} accessibilityRole="button" accessibilityLabel={`${line} 복사`} onPress={() => copy(line)}>
              <Card tone="soft" style={s.say}>
                <Text style={s.sayText}>“{line}”</Text>
                <View style={[s.copy, done && s.copyDone]}>
                  <Text style={[s.copyText, done && { color: colors.white }]}>{done ? '복사됨' : '복사'}</Text>
                </View>
              </Card>
            </Pressable>
          );
        })}
      </View>
    </>
  );

  const locked = (
    <View>
      <View style={s.fadeWrap} pointerEvents="none">
        <Step n={2} step={g.steps[1]} />
        <View style={s.fade} />
      </View>
      <Card tone="dark" style={s.gate}>
        <View style={s.gateRow}>
          <Lock size={16} color={colors.sun} />
          <Text style={s.gateKicker}>Pro 가이드</Text>
        </View>
        <Text style={s.gateTitle}>
          나머지 {g.steps.length - 1}단계와{'\n'}바로 쓰는 멘트까지 열어보세요
        </Text>
        <Text style={s.gateSub}>회식 생존 가이드 {GUIDES.length}편 전체 · 7일 무료 체험</Text>
        <Button title="Pro 알아보기" onPress={() => router.push('/paywall?from=guide')} style={{ marginTop: 14 }} />
      </Card>
    </View>
  );

  return (
    <Screen tint="violet">
      <BackLink />
      <Text style={s.kicker}>
        {g.kicker} · {g.mins}분
      </Text>
      <T variant="display" style={{ marginTop: 4 }}>
        {g.title}
      </T>
      <Card style={s.intro}>
        <Text style={s.introText}>{g.intro}</Text>
      </Card>

      <Step n={1} step={g.steps[0]} />
      {g.pro ? <ProGate fallback={locked}>{full}</ProGate> : full}

      <Pressable accessibilityRole="button" onPress={() => router.replace(`/guide/${next.id}`)}>
        <Card style={s.next}>
          <View style={{ flex: 1 }}>
            <Text style={s.nextLabel}>다음 가이드</Text>
            <Text style={s.nextTitle}>{next.title}</Text>
          </View>
          <Text style={s.nextArrow}>›</Text>
        </Card>
      </Pressable>
    </Screen>
  );
}

function Step({ n, step }: { n: number; step: GuideStep }) {
  return (
    <Card style={s.step}>
      <View style={s.num}>
        <Text style={s.numText}>{n}</Text>
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={s.stepH}>{step.h}</Text>
        <Text style={s.stepP}>{step.p}</Text>
      </View>
    </Card>
  );
}

const s = StyleSheet.create({
  kicker: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.violet, marginTop: 14 },
  intro: { marginTop: 16, marginBottom: 6, backgroundColor: colors.violet, padding: 18 },
  introText: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 25, color: colors.white },
  step: { flexDirection: 'row', gap: 14, marginTop: 10, padding: 18 },
  num: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.violetSoft, alignItems: 'center', justifyContent: 'center' },
  numText: { fontFamily: fonts.heavy, fontSize: 14, color: colors.violet },
  stepH: { fontFamily: fonts.heavy, fontSize: 16.5, color: colors.ink, marginTop: 4 },
  stepP: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 23, color: colors.sub },
  say: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 18 },
  sayText: { flex: 1, fontFamily: fonts.bold, fontSize: 15.5, lineHeight: 23, color: colors.ink },
  copy: { minWidth: 60, minHeight: 36, paddingHorizontal: 12, borderRadius: 999, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  copyDone: { backgroundColor: colors.primary },
  copyText: { fontFamily: fonts.bold, fontSize: 13, color: colors.primaryDark },
  fadeWrap: { opacity: 0.45, maxHeight: 96, overflow: 'hidden' },
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 60, experimental_backgroundImage: `linear-gradient(rgba(246,244,255,0), ${colors.violetBg})` },
  gate: { marginTop: 8, gap: 6 },
  gateRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  gateKicker: { fontFamily: fonts.bold, fontSize: 13, color: colors.sun },
  gateTitle: { fontFamily: fonts.heavy, fontSize: 19, lineHeight: 27, color: colors.white },
  gateSub: { fontFamily: fonts.regular, fontSize: 13.5, color: 'rgba(255,255,255,0.7)' },
  next: { flexDirection: 'row', alignItems: 'center', marginTop: 22 },
  nextLabel: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.faint },
  nextTitle: { fontFamily: fonts.bold, fontSize: 16, color: colors.ink, marginTop: 2 },
  nextArrow: { fontFamily: fonts.bold, fontSize: 24, color: colors.faint },
});
