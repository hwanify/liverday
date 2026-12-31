import { router } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { promptInstall, useInstall } from '../lib/pwa';
import { Btn } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Page } from '../ui/Page';
import { T } from '../ui/T';
import { c } from '../ui/tokens';

const STEPS = {
  ios: {
    title: '아이폰',
    list: ['화면 아래(또는 위)의 공유 버튼을 눌러요', '목록에서 ‘홈 화면에 추가’를 눌러요', '오른쪽 위 ‘추가’를 누르면 끝이에요'],
  },
  android: {
    title: '안드로이드',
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

  // 어느 폰인지 알면 그 방법만
  const order: ('ios' | 'android')[] = platform === 'android' ? ['android'] : platform === 'ios' ? ['ios'] : ['ios', 'android'];

  return (
    <Page onBack={back}>
      <View style={s.pad}>
        <Image source={require('../../public/icons/icon-192.png')} style={s.icon} accessibilityLabel="백일루파 아이콘" accessibilityIgnoresInvertColors />
        <T v="title1" style={{ marginTop: 20 }}>
          {standalone ? '이미 앱으로 열려 있어요' : '홈 화면에 추가'}
        </T>
        {standalone ? null : (
          <T v="body" color={c.ink2} style={{ marginTop: 6 }}>
            주소창 없이 앱처럼 열려요.
          </T>
        )}
        {!standalone && canPrompt ? <Btn title="추가하기" onPress={install} style={{ marginTop: 24 }} /> : null}
        {msg ? (
          <T v="body" style={{ marginTop: 16 }}>
            {msg}
          </T>
        ) : null}

        {!standalone
          ? order.map((p) => (
              <View key={p} style={{ marginTop: 34, gap: 14 }}>
                {order.length > 1 ? <T v="title2">{STEPS[p].title}</T> : null}
                {STEPS[p].list.map((t, i) => (
                  <View key={t} style={s.step}>
                    <T v="title2" style={{ width: 16 }}>
                      {i + 1}
                    </T>
                    <T v="body" style={{ flex: 1, lineHeight: 30 }}>
                      {t}
                    </T>
                    {p === 'ios' && i === 0 ? <Icon name="share" size={22} color={c.ink} /> : null}
                  </View>
                ))}
              </View>
            ))
          : null}
        {!standalone ? (
          <T v="callout" color={c.ink3} style={{ marginTop: 34 }}>
            카톡이나 인스타 안에서 열었다면 먼저 메뉴에서 ‘다른 브라우저로 열기’를 눌러 주세요.
          </T>
        ) : null}
      </View>
    </Page>
  );
}

const s = StyleSheet.create({
  pad: { paddingHorizontal: 24, paddingTop: 8 },
  icon: { width: 76, height: 76, borderRadius: 18 },
  step: { flexDirection: 'row', gap: 12, alignItems: 'center' },
});
