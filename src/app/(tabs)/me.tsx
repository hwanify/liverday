import Constants from 'expo-constants';
import { Redirect, router } from 'expo-router';
import { useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { FREE_HABITS } from '../../core/habits';
import type { Habit } from '../../core/model';
import { NotifySettings } from '../../features/notify/NotifySettings';
import { PRO_PREVIEW_ENABLED, usePro } from '../../features/pro/ProProvider';
import { useInstall } from '../../lib/pwa';
import { useStore } from '../../state/Store';
import { buddyOf } from '../../ui/buddy';
import { Page } from '../../ui/Page';
import { Line, Row } from '../../ui/Row';
import { T } from '../../ui/T';
import { c } from '../../ui/tokens';

/** 나: 내 습관 · 알림 · 백업 · 약관 */
export default function Me() {
  const { loaded, habits, data, stats, setArchived } = useStore();
  const { isPro, selling, togglePreview } = usePro();
  const { standalone } = useInstall();
  const taps = useRef<number[]>([]);
  const [devMsg, setDevMsg] = useState<string | null>(null);

  // 버전을 3초 안에 5번 누르면 개발용 Pro 미리보기 켜기/끄기
  async function tapVersion() {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 3000), now];
    if (taps.current.length < 5) return;
    taps.current = [];
    const on = await togglePreview();
    setDevMsg(on ? 'Pro 미리보기를 켰어요 (개발용)' : 'Pro 미리보기를 껐어요');
  }

  if (!loaded) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  if (!habits.length && !data.habits.length) return <Redirect href="/onboarding" />;

  const archived = data.habits.filter((h) => h.archived);
  const canAdd = isPro || habits.length < FREE_HABITS;
  const face = (h: Habit) => <Image source={buddyOf(h).hello} style={s.buddy} accessibilityIgnoresInvertColors />;

  return (
    <Page tab header={false}>
      <T v="title1" style={s.top}>
        나
      </T>

      {habits.map((h) => (
        <Row key={h.id} left={face(h)} title={h.name} right={`${stats[h.id]?.garlic ?? 0}일`} onPress={() => router.push(`/habits/${h.id}`)} />
      ))}
      <Row title="습관 더하기" sub={canAdd ? undefined : `무료는 ${FREE_HABITS}개까지예요`} onPress={() => router.push(canAdd ? '/habits/add' : '/paywall?from=habits')} />

      {archived.length ? (
        <>
          <Line />
          {archived.map((h) => (
            <Row
              key={h.id}
              title={h.name}
              sub={`${stats[h.id]?.garlic ?? 0}일에서 쉬는 중`}
              right={
                <Pressable accessibilityRole="button" accessibilityLabel={`${h.name} 다시 시작`} onPress={() => (canAdd ? setArchived(h.id, false) : router.push('/paywall?from=habits'))} hitSlop={12}>
                  <T v="bodyStrong" style={{ textDecorationLine: 'underline' }}>
                    다시 시작
                  </T>
                </Pressable>
              }
            />
          ))}
        </>
      ) : null}

      <Line />
      {selling ? <Row title={isPro ? 'Pro를 쓰고 있어요' : 'Pro 알아보기'} onPress={() => router.push('/paywall?from=me')} /> : null}
      <NotifySettings />
      {!standalone ? <Row title="홈 화면에 추가" onPress={() => router.push('/install')} /> : null}
      <Row title="백업" onPress={() => router.push('/data')} />

      <View style={s.foot}>
        {(['privacy', 'terms'] as const).map((d) => (
          <Pressable key={d} accessibilityRole="link" onPress={() => router.push(`/legal/${d}`)} style={s.footLink}>
            <T v="callout" color={c.ink3}>
              {d === 'privacy' ? '개인정보처리방침' : '이용약관'}
            </T>
          </Pressable>
        ))}
        {/* 스토어 빌드에서는 누를 수 없는 글자 */}
        <Pressable accessibilityLabel={`앱 버전 ${Constants.expoConfig?.version ?? ''}`} onPress={PRO_PREVIEW_ENABLED ? tapVersion : undefined} disabled={!PRO_PREVIEW_ENABLED} style={s.footLink}>
          <T v="callout" color={c.ink3}>
            {Constants.expoConfig?.version ?? ''}
          </T>
        </Pressable>
      </View>
      {devMsg ? (
        <T v="captionStrong" color={c.ink2} style={{ paddingHorizontal: 24 }}>
          {devMsg}
        </T>
      ) : null}
    </Page>
  );
}

const s = StyleSheet.create({
  top: { paddingHorizontal: 24, paddingTop: 18, paddingBottom: 10 },
  buddy: { width: 44, height: 44, marginLeft: -4 },
  foot: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14, marginTop: 18 },
  footLink: { height: 44, paddingHorizontal: 10, justifyContent: 'center' },
});
