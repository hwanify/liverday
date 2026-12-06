import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BackLink, Card, Screen, T } from '../../components/ui';
import { contactLine, isLegalId, LEGAL, LEGAL_UPDATED } from '../../lib/legal';
import { colors, fonts } from '../../lib/theme';

/** 개인정보처리방침 / 이용약관 */
export default function Legal() {
  const { doc } = useLocalSearchParams<{ doc: string }>();
  if (!isLegalId(doc)) return <Redirect href="/" />;
  const d = LEGAL[doc];
  const other = doc === 'privacy' ? 'terms' : 'privacy';

  return (
    <Screen>
      <BackLink title={d.title} />
      <T variant="sub" style={{ marginTop: 6 }}>
        {d.intro}
      </T>

      <Card tone="soft" style={s.summary}>
        {d.summary.map((line) => (
          <View key={line} style={s.bulletRow}>
            <View style={s.bullet} />
            <Text style={s.summaryText}>{line}</Text>
          </View>
        ))}
      </Card>

      {d.sections.map((sec) => (
        <View key={sec.h} style={s.section}>
          <Text style={s.h}>{sec.h}</Text>
          {sec.p.map((p) => (
            <Text key={p} style={s.p}>
              {p}
            </Text>
          ))}
        </View>
      ))}

      <View style={s.section}>
        <Text style={s.p}>{contactLine()}</Text>
        <Text style={s.meta}>시행일 {LEGAL_UPDATED}</Text>
      </View>

      <Pressable accessibilityRole="link" onPress={() => router.replace(`/legal/${other}`)} style={s.otherLink} hitSlop={8}>
        <Text style={s.link}>{LEGAL[other].title} 보기 ›</Text>
      </Pressable>
    </Screen>
  );
}

const s = StyleSheet.create({
  summary: { marginTop: 16, gap: 10 },
  bulletRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  bullet: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.mint, marginTop: 8 },
  summaryText: { flex: 1, fontFamily: fonts.bold, fontSize: 14.5, lineHeight: 22, color: colors.ink },
  section: { marginTop: 22, gap: 8 },
  h: { fontFamily: fonts.heavy, fontSize: 16, color: colors.ink },
  p: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 22, color: colors.sub },
  meta: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.faint },
  otherLink: { alignSelf: 'center', marginTop: 24, paddingVertical: 8 },
  link: { fontFamily: fonts.bold, fontSize: 14, color: colors.violet },
});
