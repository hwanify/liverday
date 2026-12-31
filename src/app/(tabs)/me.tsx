import Constants from 'expo-constants';
import { Redirect, router } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { diffDays } from '../../lib/date';
import { duration, won } from '../../core/format';
import { FREE_HABITS } from '../../core/habits';
import type { Habit } from '../../core/model';
import { NotifySettings } from '../../features/notify/NotifySettings';
import { COACH_LIVE } from '../../features/coach/client';
import { usePro } from '../../features/pro/ProProvider';
import { useInstall } from '../../lib/pwa';
import { useStore } from '../../state/Store';
import { BUDDY_LIST, buddyOf } from '../../ui/buddy';
import { Face } from '../../ui/Face';
import { Icon } from '../../ui/Icon';
import { Page } from '../../ui/Page';
import { IconTile, Row } from '../../ui/Row';
import { T } from '../../ui/T';
import { c, r } from '../../ui/tokens';

/** 나: 내 습관 · Pro · 알림 · 백업 · 약관 */
export default function Me() {
  const { loaded, habits, data, stats, today, setArchived } = useStore();
  const { isPro, selling, preview, togglePreview } = usePro();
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
  const total = habits.reduce((n, h) => n + (stats[h.id]?.garlic ?? 0), 0);
  const canAdd = isPro || habits.length < FREE_HABITS;
  const sub = (h: Habit) => {
    const day = diffDays(h.startDate, today) + 1;
    const per = h.perDay > 0 ? `하루 ${won(h.perDay)}` : h.minutes > 0 ? `하루 ${duration(h.minutes)}` : '';
    return [day > 0 ? `${day}일째` : '시작 전', per].filter(Boolean).join(' · ');
  };

  return (
    <Page tab header={false} bg={c.band}>
      <View style={s.top}>
        <T v="title1">나</T>
        <T v="calloutStrong" color={c.ink2} style={{ marginTop: 4 }}>
          지금까지 참은 날, 모두 합쳐 {total}일
        </T>
      </View>

      {selling ? (
        <Pressable accessibilityRole="button" onPress={() => router.push('/paywall?from=me')} style={({ pressed }) => [s.pro, pressed && { opacity: 0.92 }]}>
          <View style={{ flex: 1 }}>
            <T v="captionStrong" color={c.gold}>
              Pro{preview ? ' · 미리보기(개발용)' : ''}
            </T>
            <T v="title3" color={c.white} style={{ marginTop: 4 }}>
              {isPro ? 'Pro를 쓰고 있어요' : COACH_LIVE ? '루파와 AI 대화 · 습관 무제한' : '습관을 몇 개든 같이'}
            </T>
            <T v="caption" color="rgba(255,255,255,0.72)" style={{ marginTop: 2 }}>
              {isPro ? '고마워요. 백일까지 같이 가요' : '7일 무료 체험 · 언제든 해지'}
            </T>
          </View>
          <View style={s.proFaces}>
            {BUDDY_LIST.map((b, i) => (
              <View key={b.id} style={{ marginLeft: i ? -12 : 0 }}>
                <Face buddy={b} size={34} ring={c.ink} />
              </View>
            ))}
          </View>
        </Pressable>
      ) : null}

      <Group title="내 습관">
        {habits.map((h) => (
          <Row
            key={h.id}
            left={<Face buddy={buddyOf(h)} size={40} />}
            title={h.name}
            sub={sub(h)}
            right={`${stats[h.id]?.garlic ?? 0}일`}
            onPress={() => router.push(`/habits/${h.id}`)}
          />
        ))}
        <Row
          left={
            <IconTile bg={c.fill} size={40}>
              <Icon name="plus" size={22} color={c.ink} />
            </IconTile>
          }
          title="습관 더하기"
          sub={canAdd ? '여러 개를 같이 참아도 돼요' : `무료는 ${FREE_HABITS}개까지 · Pro면 무제한`}
          onPress={() => router.push(canAdd ? '/habits/add' : '/paywall?from=habits')}
        />
      </Group>

      {archived.length ? (
        <Group title="보관한 습관">
          {archived.map((h) => (
            <Row
              key={h.id}
              left={
                <View style={{ opacity: 0.45 }}>
                  <Face buddy={buddyOf(h)} size={40} />
                </View>
              }
              title={h.name}
              sub={`${stats[h.id]?.garlic ?? 0}일에서 멈춤`}
              right={
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${h.name} 다시 시작`}
                  onPress={() => (canAdd ? setArchived(h.id, false) : router.push('/paywall?from=habits'))}
                  style={s.smallBtn}
                >
                  <T v="captionStrong" color={c.ink}>
                    다시 시작
                  </T>
                </Pressable>
              }
            />
          ))}
        </Group>
      ) : null}

      <NotifySettings />

      <Group title="기록">
        {!standalone ? <Row title="홈 화면에 추가" sub="앱처럼 바로 열어요" onPress={() => router.push('/install')} /> : null}
        <Row title="백업 · 불러오기" sub="기록은 이 폰에만 있어요" onPress={() => router.push('/data')} />
      </Group>

      <Group title="정보">
        <Row title="개인정보처리방침" onPress={() => router.push('/legal/privacy')} />
        <Row title="이용약관" onPress={() => router.push('/legal/terms')} />
      </Group>

      <Pressable accessibilityLabel="앱 버전" onPress={tapVersion} style={s.version}>
        <T v="caption" color={c.ink3} align="center">
          버전 {Constants.expoConfig?.version ?? ''}
        </T>
      </Pressable>
      {devMsg ? (
        <T v="captionStrong" color={c.brandInk} align="center">
          {devMsg}
        </T>
      ) : null}
    </Page>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ marginTop: 20 }}>
      <T v="captionStrong" color={c.ink3} style={{ marginLeft: 28, marginBottom: 8 }}>
        {title}
      </T>
      <View style={s.card}>{children}</View>
    </View>
  );
}

const s = StyleSheet.create({
  top: { paddingHorizontal: 20, paddingTop: 20 },
  pro: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 16, marginTop: 18, padding: 20, borderRadius: r.lg, backgroundColor: c.ink },
  card: { marginHorizontal: 16, borderRadius: r.lg, backgroundColor: c.bg, overflow: 'hidden', paddingVertical: 4 },
  proFaces: { flexDirection: 'row', alignItems: 'center' },
  smallBtn: { height: 32, paddingHorizontal: 12, borderRadius: r.pill, backgroundColor: c.fill, justifyContent: 'center' },
  version: { alignSelf: 'center', paddingVertical: 16, paddingHorizontal: 24, marginTop: 8 },
});
