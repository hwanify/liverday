import * as Clipboard from 'expo-clipboard';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { TIPS } from '../../content/tips';
import { REFUSALS } from '../../lib/refusals';
import { useStore } from '../../state/Store';
import { Btn } from '../../ui/Button';
import { Icon } from '../../ui/Icon';
import { Page } from '../../ui/Page';
import { POSES } from '../../ui/Scene';
import { T } from '../../ui/T';
import { c, r } from '../../ui/tokens';

const LINES = [
  { name: '정신건강위기상담', num: '1577-0199', tel: '15770199', desc: '마음이 많이 힘들 때 · 24시간' },
  { name: '자살예방상담', num: '109', tel: '109', desc: '스스로를 해치고 싶을 때 · 24시간' },
  { name: '금연상담전화', num: '1544-9030', tel: '15449030', desc: '담배를 끊는 데 도움이 필요할 때' },
];

/** 참기 힘들 때: 60초 숨 고르기 · 습관별 팁 · (술) 거절 멘트 · 도움 전화 */
export default function Sos() {
  const { loaded, habits, active, data, today } = useStore();
  const [pick, setPick] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  if (!active) return <Redirect href="/onboarding" />;

  const habit = habits.find((h) => h.id === pick) ?? active;
  const breathsToday = data.urges.filter((u) => u.slice(0, 10) === today).length;
  const lines = REFUSALS.filter((x) => x.group !== 'message').slice(0, 5);

  return (
    <Page tab header={false} bg={c.band}>
      <View style={s.top}>
        <T v="title1">참기 힘들 때</T>
        <T v="callout" color={c.ink2} style={{ marginTop: 4 }}>
          지금 이 순간만 넘기면 돼요. 달곰이 같이 있을게요.
        </T>
      </View>

      <View style={s.card}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Image source={POSES.cheer} style={{ width: 96, height: 96 }} />
          <View style={{ flex: 1 }}>
            <T v="title2">60초 숨 고르기</T>
            <T v="callout" color={c.ink2} style={{ marginTop: 2 }}>
              당기는 마음은 파도처럼 지나가요
            </T>
            {breathsToday ? (
              <T v="captionStrong" color={c.brandInk} style={{ marginTop: 4 }}>
                오늘 {breathsToday}번 버텼어요
              </T>
            ) : null}
          </View>
        </View>
        <Btn title="지금 시작하기" onPress={() => router.push('/breathe')} style={{ marginTop: 14 }} />
      </View>

      <View style={s.card}>
        <T v="title3">바로 해 볼 수 있는 것</T>
        {habits.length > 1 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, marginTop: 12 }}>
            {habits.map((h) => {
              const on = h.id === habit.id;
              return (
                <Pressable
                  key={h.id}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: on }}
                  onPress={() => setPick(h.id)}
                  style={[s.chip, on ? { backgroundColor: c.ink } : { backgroundColor: c.fill }]}
                >
                  <T v="captionStrong" color={on ? c.white : c.ink2}>
                    {h.name}
                  </T>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}
        <View style={{ marginTop: 12, gap: 2 }}>
          {TIPS[habit.kind].map((t, i) => (
            <View key={t} style={s.tip}>
              <View style={s.num}>
                <T v="captionStrong" color={c.brandInk}>
                  {i + 1}
                </T>
              </View>
              <T v="body" style={{ flex: 1 }}>
                {t}
              </T>
            </View>
          ))}
        </View>
      </View>

      {habit.kind === 'alcohol' ? (
        <View style={s.card}>
          <T v="title3">술자리 거절 멘트</T>
          <T v="caption" color={c.ink3} style={{ marginTop: 2 }}>
            누르면 복사돼요
          </T>
          <View style={{ marginTop: 10, gap: 8 }}>
            {lines.map((l) => (
              <Pressable
                key={l.text}
                accessibilityRole="button"
                accessibilityLabel={`${l.when}: ${l.text} 복사`}
                onPress={async () => {
                  await Clipboard.setStringAsync(l.text).catch(() => undefined);
                  setCopied(l.text);
                  setTimeout(() => setCopied((x) => (x === l.text ? null : x)), 1500);
                }}
                style={({ pressed }) => [s.refusal, pressed && { backgroundColor: '#E9ECE7' }]}
              >
                <T v="caption" color={c.ink3}>
                  {l.when}
                </T>
                <T v="bodyStrong" style={{ marginTop: 2 }}>
                  “{l.text}”
                </T>
                {copied === l.text ? (
                  <T v="captionStrong" color={c.brandInk} style={{ marginTop: 4 }}>
                    복사했어요
                  </T>
                ) : null}
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      <View style={s.card}>
        <T v="title3">혼자 버티기 힘들면</T>
        <T v="caption" color={c.ink3} style={{ marginTop: 2 }}>
          누르면 바로 전화가 연결돼요
        </T>
        <View style={{ marginTop: 8 }}>
          {LINES.map((l) => (
            <Pressable
              key={l.tel}
              accessibilityRole="button"
              accessibilityLabel={`${l.name} ${l.num} 전화하기`}
              onPress={() => Linking.openURL(`tel:${l.tel}`)}
              style={({ pressed }) => [s.line, pressed && { opacity: 0.7 }]}
            >
              <View style={{ flex: 1 }}>
                <T v="bodyStrong">
                  {l.name} {l.num}
                </T>
                <T v="caption" color={c.ink3}>
                  {l.desc}
                </T>
              </View>
              <View style={s.call}>
                <Icon name="phone" size={18} color={c.brandInk} />
              </View>
            </Pressable>
          ))}
        </View>
      </View>
      <T v="caption" color={c.ink3} align="center" style={{ marginTop: 8, marginBottom: 8 }}>
        백일곰은 진단이나 치료를 대신하지 않아요.
      </T>
    </Page>
  );
}

const s = StyleSheet.create({
  top: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16 },
  card: { backgroundColor: c.bg, borderRadius: r.lg, marginHorizontal: 16, marginBottom: 12, padding: 20 },
  chip: { height: 32, paddingHorizontal: 12, borderRadius: r.pill, justifyContent: 'center' },
  tip: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 8 },
  num: { width: 24, height: 24, borderRadius: 12, backgroundColor: c.brandSoft, alignItems: 'center', justifyContent: 'center', marginTop: 0 },
  refusal: { backgroundColor: c.fill, borderRadius: r.md, paddingHorizontal: 14, paddingVertical: 12 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  call: { width: 40, height: 40, borderRadius: 20, backgroundColor: c.brandSoft, alignItems: 'center', justifyContent: 'center' },
});
