import { router } from 'expo-router';
import { ReactNode, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { promptInstall, useInstall } from '../lib/pwa';
import { BUDDY } from '../ui/buddy';
import { Btn } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Page } from '../ui/Page';
import { mix } from '../ui/Pond';
import { T } from '../ui/T';
import { c, r } from '../ui/tokens';

const STEPS = {
  ios: {
    title: '아이폰 Safari',
    list: ['화면 아래(또는 위)의 공유 버튼을 눌러요', '목록에서 ‘홈 화면에 추가’를 눌러요', '오른쪽 위 ‘추가’를 누르면 끝이에요'],
  },
  android: {
    title: '안드로이드 Chrome · 삼성 인터넷',
    list: ['오른쪽 위(또는 아래) 메뉴를 눌러요', '‘홈 화면에 추가’나 ‘앱 설치’를 눌러요', '‘추가’를 누르면 끝이에요'],
  },
} as const;

/** 홈 화면에 추가 안내 */
export default function Install() {
  const { standalone, platform, canPrompt } = useInstall();
  const [msg, setMsg] = useState<string | null>(null);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/me'));

  async function install() {
    const ok = await promptInstall();
    setMsg(ok ? '홈 화면에 추가했어요! 이제 아이콘으로 열어 보세요.' : '언제든 다시 할 수 있어요.');
  }

  const order: ('ios' | 'android')[] = platform === 'android' ? ['android', 'ios'] : ['ios', 'android'];

  return (
    <Page onBack={back} title="홈 화면에 추가" bg={c.band}>
      <HomeScreen />
      <View style={{ alignItems: 'center', paddingHorizontal: 24, marginTop: 20 }}>
        <T v="title1" align="center">
          {standalone ? '이미 앱으로 열려 있어요' : '앱처럼 바로 열려요'}
        </T>
        <T v="callout" color={c.ink2} align="center" style={{ marginTop: 6 }}>
          {standalone ? '매일 이 아이콘으로 들어오면 돼요.' : '주소창 없이 꽉 찬 화면으로 볼 수 있어요.'}
        </T>
      </View>

      {!standalone && canPrompt ? (
        <Card>
          <Btn title="홈 화면에 추가하기" onPress={install} />
          {msg ? (
            <T v="calloutStrong" color={c.brandInk} align="center" style={{ marginTop: 12 }}>
              {msg}
            </T>
          ) : null}
        </Card>
      ) : null}

      {!standalone
        ? order.map((p) => (
            <Card key={p}>
              <T v="title3">{STEPS[p].title}</T>
              {STEPS[p].list.map((t, i) => (
                <View key={t} style={s.step}>
                  <View style={s.num}>
                    <T v="captionStrong" color={c.ink}>
                      {i + 1}
                    </T>
                  </View>
                  <T v="body" style={{ flex: 1 }}>
                    {t}
                  </T>
                  {p === 'ios' && i === 0 ? <Icon name="share" size={20} color={c.ink2} /> : null}
                </View>
              ))}
            </Card>
          ))
        : null}

      {!standalone ? (
        <T v="caption" color={c.ink3} align="center" style={{ marginTop: 18, paddingHorizontal: 32 }}>
          카톡이나 인스타 안에서 열었다면 먼저 메뉴에서{'\n'}‘다른 브라우저로 열기’를 눌러 주세요.
        </T>
      ) : null}
    </Page>
  );
}

function Card({ children }: { children: ReactNode }) {
  return <View style={s.card}>{children}</View>;
}

/** 홈 화면에 놓인 아이콘 그림 */
function HomeScreen() {
  const b = BUDDY.pink;
  const other = '#FFFFFF';
  return (
    <View style={[s.phone, { backgroundColor: mix(b.tint, b.body, 0.35) }]} accessibilityLabel="홈 화면에 놓인 백일루파 아이콘">
      {[0, 1, 2, 3].map((i) => (
        <View key={i} style={{ alignItems: 'center', gap: 7 }}>
          {i === 1 ? (
            <Image source={require('../../public/icons/icon-192.png')} style={s.icon} accessibilityIgnoresInvertColors />
          ) : (
            <View style={[s.icon, { backgroundColor: other, opacity: 0.5 }]} />
          )}
          {i === 1 ? <T v="micro">백일루파</T> : <View style={[s.name, { backgroundColor: other }]} />}
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  phone: { flexDirection: 'row', justifyContent: 'center', gap: 20, marginHorizontal: 16, marginTop: 4, borderRadius: r.xl, paddingVertical: 34 },
  icon: { width: 60, height: 60, borderRadius: 14 },
  name: { width: 34, height: 7, borderRadius: 4, opacity: 0.5, marginTop: 4 },
  card: { backgroundColor: c.bg, borderRadius: r.lg, marginHorizontal: 16, marginTop: 14, padding: 20 },
  step: { flexDirection: 'row', gap: 12, alignItems: 'center', marginTop: 14 },
  num: { width: 26, height: 26, borderRadius: 13, backgroundColor: c.fill, alignItems: 'center', justifyContent: 'center' },
});
