import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { contactLine, isLegalId, LEGAL, LEGAL_UPDATED } from '../../lib/legal';
import { Page } from '../../ui/Page';
import { T } from '../../ui/T';
import { c } from '../../ui/tokens';

/** 개인정보처리방침 / 이용약관 */
export default function Legal() {
  const { doc } = useLocalSearchParams<{ doc: string }>();
  if (!isLegalId(doc)) return <Redirect href="/" />;
  const d = LEGAL[doc];
  const other = doc === 'privacy' ? 'terms' : 'privacy';
  const back = () => (router.canGoBack() ? router.back() : router.replace('/me'));

  return (
    <Page onBack={back}>
      <View style={s.pad}>
        <T v="title1" style={{ marginBottom: 8 }}>
          {d.title}
        </T>
        <T v="callout" color={c.ink2}>
          {d.intro}
        </T>

        <View style={s.summary}>
          {d.summary.map((line) => (
            <View key={line} style={s.bulletRow}>
              <View style={s.bullet} />
              <T v="calloutStrong" style={{ flex: 1 }}>
                {line}
              </T>
            </View>
          ))}
        </View>

        {d.sections.map((sec) => (
          <View key={sec.h} style={s.section}>
            <T v="title3">{sec.h}</T>
            {sec.p.map((p) => (
              <T key={p} v="callout" color={c.ink2}>
                {p}
              </T>
            ))}
          </View>
        ))}

        <View style={s.section}>
          <T v="callout" color={c.ink2}>
            {contactLine()}
          </T>
          <T v="caption" color={c.ink3}>
            시행일 {LEGAL_UPDATED}
          </T>
        </View>

        <Pressable accessibilityRole="link" onPress={() => router.replace(`/legal/${other}`)} style={s.other} hitSlop={8}>
          <T v="calloutStrong" style={{ textDecorationLine: 'underline' }}>
            {LEGAL[other].title} 보기
          </T>
        </Pressable>
      </View>
    </Page>
  );
}

const s = StyleSheet.create({
  pad: { paddingHorizontal: 24 },
  summary: { marginTop: 20, gap: 8 },
  bulletRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  bullet: { width: 4, height: 4, borderRadius: 2, backgroundColor: c.ink, marginTop: 9 },
  section: { marginTop: 26, gap: 8 },
  other: { alignSelf: 'center', marginTop: 28, paddingVertical: 10 },
});
