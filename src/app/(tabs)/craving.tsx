import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { LiverArt } from '../../components/Liver';
import { Card, Chip, Screen, T } from '../../components/ui';
import { GUIDES } from '../../lib/guide';
import { REFUSAL_GROUPS, RefusalGroup, REFUSALS } from '../../lib/refusals';
import { colors, fonts } from '../../lib/theme';
import { useAppStore } from '../../state/AppStore';

/** 술 당길 때: 1분 숨 고르기 + 거절 멘트 + 도움 받을 곳 */
export default function Craving() {
  const { data } = useAppStore();
  const [group, setGroup] = useState<RefusalGroup>('seat');
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const held = data.urges.length;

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

  return (
    <Screen tint="violet" bottom={false}>
      <View style={s.hero}>
        <View style={{ flex: 1 }}>
          <T variant="title">술 당길 때</T>
          <T variant="sub" style={{ marginTop: 4 }}>
            {'괜찮아, 당길 수 있어.\n딱 1분만 같이 버텨보자.'}
          </T>
        </View>
        <LiverArt mood={1} size={108} />
      </View>

      <Pressable accessibilityRole="button" accessibilityLabel="1분 숨 고르기 시작" onPress={() => router.push('/breathe')}>
        {({ pressed }) => (
          <Card tone="violet" style={[s.breathe, pressed && { transform: [{ scale: 0.98 }] }]}>
            <View style={{ flex: 1 }}>
              <Text style={s.breatheKicker}>1분</Text>
              <Text style={s.breatheTitle}>같이 숨 고르기</Text>
              <Text style={s.breatheSub}>간이 커지면 들이쉬고, 작아지면 내쉬어요.</Text>
            </View>
            <View style={s.play}>
              <Svg width={22} height={22} viewBox="0 0 24 24" fill={colors.violet}>
                <Path d="M8 5.5v13l10.5-6.5z" />
              </Svg>
            </View>
          </Card>
        )}
      </Pressable>
      {held > 0 ? (
        <Text style={s.held}>
          지금까지 <Text style={s.heldNum}>{held}번</Text>, 당길 때 1분을 버텼어요.
        </Text>
      ) : null}

      <Pressable accessibilityRole="button" accessibilityLabel="간 대리 코치랑 얘기하기" onPress={() => router.push('/coach')}>
        {({ pressed }) => (
          <Card style={[s.guide, pressed && { transform: [{ scale: 0.98 }] }]}>
            <View style={[s.guideIcon, { backgroundColor: colors.violetSoft }]}>
              <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={colors.violet} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                <Path d="M4 6.5A2.5 2.5 0 016.5 4h11A2.5 2.5 0 0120 6.5v7a2.5 2.5 0 01-2.5 2.5H10l-4.5 4v-4h0A1.5 1.5 0 014 14.5z" />
              </Svg>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.guideTitle}>간 대리 코치랑 얘기하기</Text>
              <Text style={s.guideSub}>당길 때, 회식 전날, 털어놓고 싶을 때</Text>
            </View>
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors.faint} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
              <Path d="M9 5l7 7-7 7" />
            </Svg>
          </Card>
        )}
      </Pressable>

      <Pressable accessibilityRole="button" accessibilityLabel="회식 생존 가이드 보기" onPress={() => router.push('/guide')}>
        {({ pressed }) => (
          <Card style={[s.guide, pressed && { transform: [{ scale: 0.98 }] }]}>
            <View style={s.guideIcon}>
              <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={colors.primary} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                <Path d="M4 5.5A1.5 1.5 0 015.5 4H11v16H5.5A1.5 1.5 0 014 18.5zM20 5.5A1.5 1.5 0 0018.5 4H13v16h5.5a1.5 1.5 0 001.5-1.5z" />
              </Svg>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.guideTitle}>회식 생존 가이드</Text>
              <Text style={s.guideSub}>2차 빠지기, 사이다 건배 등 {GUIDES.length}편</Text>
            </View>
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors.faint} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
              <Path d="M9 5l7 7-7 7" />
            </Svg>
          </Card>
        )}
      </Pressable>

      <T variant="h2" style={{ marginTop: 26, marginLeft: 4 }}>
        거절 멘트
      </T>
      <T variant="sub" style={{ marginLeft: 4 }}>
        눌러서 복사해 두고, 그대로 말하거나 보내요.
      </T>
      <View style={s.chips}>
        {REFUSAL_GROUPS.map((g) => (
          <Chip key={g.id} label={g.label} selected={group === g.id} onPress={() => setGroup(g.id)} />
        ))}
      </View>
      <View style={{ gap: 10, marginTop: 14 }}>
        {REFUSALS.filter((r) => r.group === group).map((r) => {
          const done = copied === r.text;
          return (
            <Pressable key={r.text} accessibilityRole="button" accessibilityLabel={`${r.text} 복사`} onPress={() => copy(r.text)}>
              {({ pressed }) => (
                <Card style={[s.card, pressed && { opacity: 0.85 }]}>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={s.when}>{r.when}</Text>
                    <Text style={s.line}>{r.text}</Text>
                  </View>
                  <View style={[s.copy, done && s.copyDone]}>
                    <Text style={[s.copyText, done && { color: colors.white }]}>{done ? '복사됨' : '복사'}</Text>
                  </View>
                </Card>
              )}
            </Pressable>
          );
        })}
      </View>

      <Pressable accessibilityRole="link" onPress={() => router.push('/help')}>
        <Card style={s.help}>
          <View style={{ flex: 1 }}>
            <Text style={s.helpTitle}>술 생각보다 마음이 더 힘든 날이면</Text>
            <Text style={s.helpLink}>도움 받을 곳 보기</Text>
          </View>
          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={colors.faint} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M9 5l7 7-7 7" />
          </Svg>
        </Card>
      </Pressable>
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', paddingTop: 18, paddingBottom: 14 },
  breathe: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 22 },
  breatheKicker: { fontFamily: fonts.heavy, fontSize: 14, color: '#CFC9FF' },
  breatheTitle: { fontFamily: fonts.heavy, fontSize: 22, color: colors.white, marginTop: 2 },
  breatheSub: { fontFamily: fonts.regular, fontSize: 13.5, lineHeight: 20, color: 'rgba(255,255,255,0.85)', marginTop: 6 },
  play: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', paddingLeft: 3 },
  held: { fontFamily: fonts.regular, fontSize: 13.5, color: colors.sub, marginTop: 12, marginLeft: 4 },
  heldNum: { fontFamily: fonts.bold, color: colors.violet },
  guide: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 12, padding: 16 },
  guideIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  guideTitle: { fontFamily: fonts.heavy, fontSize: 16.5, color: colors.ink },
  guideSub: { fontFamily: fonts.regular, fontSize: 13.5, color: colors.sub, marginTop: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 18 },
  when: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.violet },
  line: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 24, color: colors.ink },
  copy: { minWidth: 60, minHeight: 36, paddingHorizontal: 12, borderRadius: 999, backgroundColor: colors.violetSoft, alignItems: 'center', justifyContent: 'center' },
  copyDone: { backgroundColor: colors.violet },
  copyText: { fontFamily: fonts.bold, fontSize: 13, color: colors.violet },
  help: { flexDirection: 'row', alignItems: 'center', marginTop: 22 },
  helpTitle: { fontFamily: fonts.regular, fontSize: 13.5, color: colors.sub },
  helpLink: { fontFamily: fonts.bold, fontSize: 16, color: colors.ink, marginTop: 2 },
});
