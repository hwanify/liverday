import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { BackLink, Button, Card, Screen, T } from '../components/ui';
import { promptInstall, useInstall } from '../lib/pwa';
import { colors, fonts } from '../lib/theme';

const IOS = [
  '아래쪽(또는 위쪽) 공유 버튼을 눌러요. 네모에서 화살표가 나오는 모양이에요.',
  '목록을 올려서 ‘홈 화면에 추가’를 눌러요.',
  '오른쪽 위 ‘추가’를 누르면 끝!',
];
const ANDROID = ['오른쪽 위 ⋮ 메뉴를 눌러요.', '‘홈 화면에 추가’ 또는 ‘앱 설치’를 눌러요.', '‘설치’(또는 ‘추가’)를 누르면 끝!'];

/** 홈 화면에 추가 안내 */
export default function Install() {
  const { standalone, platform, canPrompt } = useInstall();
  const [msg, setMsg] = useState<string | null>(null);

  async function install() {
    const ok = await promptInstall();
    setMsg(ok ? '홈 화면에 추가했어요! 이제 아이콘으로 열어 보세요.' : '다음에 언제든 다시 할 수 있어요.');
  }

  const order: ('ios' | 'android')[] = platform === 'android' ? ['android', 'ios'] : ['ios', 'android'];

  return (
    <Screen>
      <BackLink title="홈 화면에 추가" />
      <View style={s.hero}>
        <Image source={require('../../public/icons/icon-192.png')} style={s.icon} />
        <T variant="title" style={{ textAlign: 'center', marginTop: 14 }}>
          {standalone ? '이미 앱으로 열려 있어요' : '앱처럼 바로 열리게'}
        </T>
        <T variant="sub" style={{ textAlign: 'center', marginTop: 4 }}>
          {standalone
            ? '홈 화면 아이콘으로 들어오셨네요. 매일 여기서 열면 돼요.'
            : '홈 화면에 아이콘을 두면 주소창 없이 꽉 찬 화면으로 열려요.\n설치 파일도, 가입도 필요 없어요.'}
        </T>
      </View>

      {!standalone && canPrompt ? (
        <Card style={{ marginTop: 6 }}>
          <Button title="홈 화면에 추가하기" onPress={install} />
          {msg ? <Text style={s.msg}>{msg}</Text> : null}
        </Card>
      ) : null}

      {!standalone
        ? order.map((p) => (
            <Card key={p} style={s.block}>
              <Text style={s.h}>{p === 'ios' ? '아이폰 (Safari)' : '안드로이드 (Chrome · 삼성 인터넷)'}</Text>
              {(p === 'ios' ? IOS : ANDROID).map((t, i) => (
                <View key={t} style={s.step}>
                  <View style={s.num}>
                    <Text style={s.numText}>{i + 1}</Text>
                  </View>
                  <Text style={s.stepText}>{t}</Text>
                </View>
              ))}
            </Card>
          ))
        : null}

      {!standalone ? (
        <Card tone="soft" style={s.block}>
          <Text style={s.tipH}>카톡이나 인스타에서 링크를 열었다면</Text>
          <T variant="sub" style={{ marginTop: 4 }}>
            그 안에서는 추가가 안 돼요. 오른쪽 위 메뉴에서 ‘다른 브라우저로 열기’(아이폰은 ‘Safari로 열기’)를 먼저 눌러 주세요.
          </T>
        </Card>
      ) : null}
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: { alignItems: 'center', paddingTop: 16, paddingBottom: 18 },
  icon: { width: 88, height: 88, borderRadius: 22, boxShadow: '0 10px 26px rgba(255, 93, 79, 0.22)' },
  msg: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.primaryDark, marginTop: 12, textAlign: 'center' },
  block: { marginTop: 12 },
  h: { fontFamily: fonts.heavy, fontSize: 16.5, color: colors.ink, marginBottom: 6 },
  step: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', marginTop: 10 },
  num: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  numText: { fontFamily: fonts.heavy, fontSize: 13, color: colors.primaryDark },
  stepText: { flex: 1, fontFamily: fonts.regular, fontSize: 15, lineHeight: 23, color: colors.ink, marginTop: 1 },
  tipH: { fontFamily: fonts.heavy, fontSize: 15.5, color: colors.ink },
});
