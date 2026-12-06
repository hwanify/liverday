import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { LiverArt } from '../components/Liver';
import { BackLink, Chip, Rule, Screen, T } from '../components/ui';
import { REFUSAL_GROUPS, RefusalGroup, REFUSALS } from '../lib/refusals';
import { colors, fonts, radius } from '../lib/theme';
import { useAppStore } from '../state/AppStore';

/** 술 당길 때: 1분 숨 고르기 + 거절 멘트 + 도움 받을 곳 */
export default function Craving() {
  const { data } = useAppStore();
  const [group, setGroup] = useState<RefusalGroup>('seat');
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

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
    <Screen>
      <BackLink />
      <View style={s.hero}>
        <View style={{ flex: 1 }}>
          <T variant="display">술 당길 때</T>
          <T variant="sub" style={{ marginTop: 6 }}>
            {'괜찮아, 당길 수 있어.\n딱 1분만 같이 버텨보자.'}
          </T>
        </View>
        <View style={{ marginRight: -10 }}>
          <LiverArt mood={1} size={120} />
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="1분 숨 고르기 시작"
        onPress={() => router.push('/breathe')}
        style={({ pressed }) => [s.breathe, pressed && { opacity: 0.85 }]}
      >
        <View style={{ flex: 1 }}>
          <Text style={s.breatheKicker}>1분</Text>
          <Text style={s.breatheTitle}>같이 숨 고르기</Text>
          <Text style={s.breatheSub}>간이 커지면 들이쉬고, 작아지면 내쉬어요.</Text>
        </View>
        <Svg width={46} height={46} viewBox="0 0 46 46" fill="none" stroke={colors.white} strokeWidth={2.4} strokeLinecap="round">
          <Path d="M23 4.5C33.6 4.2 41.7 12.5 41.5 23.2 41.3 33.4 33.3 41.6 22.6 41.5 12.4 41.4 4.4 33.2 4.6 22.9 4.8 13.1 12.3 5.2 24.1 4.8" />
          <Path d="M19 15.5 L29.5 23 L19 30.5" strokeLinejoin="round" />
        </Svg>
      </Pressable>
      {held > 0 ? (
        <Text style={s.held}>
          지금까지 <Text style={s.heldNum}>{held}</Text>번, 당길 때 1분을 버텼어요.
        </Text>
      ) : null}

      <View style={s.section}>
        <Text style={s.sectionTitle}>거절 멘트</Text>
        <T variant="sub">눌러서 복사해 두고, 필요할 때 그대로 말하거나 보내요.</T>
        <View style={s.chips}>
          {REFUSAL_GROUPS.map((g) => (
            <Chip key={g.id} label={g.label} selected={group === g.id} onPress={() => setGroup(g.id)} />
          ))}
        </View>
        <Rule strong style={{ marginTop: 14 }} />
        {REFUSALS.filter((r) => r.group === group).map((r, i) => {
          const done = copied === r.text;
          return (
            <View key={r.text}>
              {i > 0 ? <Rule /> : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${r.text} 복사`}
                onPress={() => copy(r.text)}
                style={({ pressed }) => [s.card, pressed && { opacity: 0.7 }]}
              >
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={s.when}>{r.when}</Text>
                  <Text style={s.line}>{r.text}</Text>
                </View>
                <View style={[s.copy, done && s.copyDone]}>
                  <Text style={[s.copyText, done && { color: colors.white }]}>{done ? '복사됨' : '복사'}</Text>
                </View>
              </Pressable>
            </View>
          );
        })}
        <Rule strong />
      </View>

      <Pressable accessibilityRole="link" onPress={() => router.push('/help')} style={s.help}>
        <Text style={s.helpTitle}>술 생각보다 마음이 더 힘든 날이면</Text>
        <Text style={s.helpLink}>도움 받을 곳 보기 →</Text>
      </Pressable>
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'flex-end', paddingTop: 16 },
  breathe: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 18,
    paddingHorizontal: 18,
    paddingVertical: 18,
    backgroundColor: colors.ink,
    borderRadius: radius.sm,
  },
  breatheKicker: { fontFamily: fonts.num, fontSize: 26, lineHeight: 28, color: colors.red },
  breatheTitle: { fontFamily: fonts.heavy, fontSize: 21, color: colors.white, marginTop: 2 },
  breatheSub: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.white, opacity: 0.8, marginTop: 6 },
  held: { fontFamily: fonts.regular, fontSize: 13, color: colors.sub, marginTop: 10 },
  heldNum: { fontFamily: fonts.bold, color: colors.redText },
  section: { marginTop: 30, gap: 4 },
  sectionTitle: { fontFamily: fonts.heavy, fontSize: 20, color: colors.ink },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 15 },
  when: { fontFamily: fonts.bold, fontSize: 12, color: colors.redText },
  line: { fontFamily: fonts.bold, fontSize: 16.5, lineHeight: 25, color: colors.ink },
  copy: {
    minWidth: 58,
    minHeight: 36,
    paddingHorizontal: 10,
    borderWidth: 1.5,
    borderColor: colors.ink,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copyDone: { backgroundColor: colors.ink },
  copyText: { fontFamily: fonts.bold, fontSize: 13, color: colors.ink },
  help: { marginTop: 26, paddingVertical: 14, paddingHorizontal: 14, borderLeftWidth: 3, borderColor: colors.red, gap: 4 },
  helpTitle: { fontFamily: fonts.regular, fontSize: 14, color: colors.ink },
  helpLink: { fontFamily: fonts.bold, fontSize: 15, color: colors.ink, textDecorationLine: 'underline' },
});
