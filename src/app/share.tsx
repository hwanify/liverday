import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Platform, StyleSheet, Text, View } from 'react-native';
import { LiverArt, LiverMood } from '../components/Liver';
import { BackLink, Button, Screen, T } from '../components/ui';
import { bottles, won } from '../lib/format';
import { renderCard, SHARE_LIVER_ID, shareCard } from '../lib/shareCard';
import { colors, fonts } from '../lib/theme';
import { useAppStore } from '../state/AppStore';

/** 자랑 카드: 인스타 스토리 크기 이미지로 저장·공유 */
export default function Share() {
  const { loaded, data, stats } = useAppStore();
  const [url, setUrl] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const zero = !stats || stats.streak === 0;
  const mood: LiverMood = !stats ? 2 : stats.hangover ? 'hangover' : stats.level >= 2 ? stats.level : 2;

  useEffect(() => {
    if (!stats) return;
    let alive = true;
    // 숨겨 둔 간 그림이 그려진 다음에 캔버스로 옮긴다
    const t = setTimeout(async () => {
      const u = await renderCard({
        big: zero ? stats.totalRestDays : stats.streak,
        unit: zero ? '일' : '일째',
        caption: zero ? '지금까지 같이 쉰 날' : '연속 간 쉬는 날',
        money: won(stats.savedMoney),
        bottles: `${bottles(stats.savedBottles)}병`,
        restDays: `${stats.totalRestDays}일`,
      });
      if (alive) setUrl(u);
    }, 300);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [stats, zero]);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  if (!data.settings || !stats) return <Redirect href="/onboarding" />;

  async function onShare() {
    if (!url || busy) return;
    setBusy(true);
    const r = await shareCard(url);
    setBusy(false);
    setMsg(r === 'downloaded' ? '이미지를 저장했어요. 사진첩이나 다운로드 폴더를 확인해 주세요.' : r === 'shared' ? null : '앱 버전에서는 곧 열려요.');
  }

  return (
    <Screen>
      <BackLink title="자랑 카드" />
      <T variant="sub" style={{ marginTop: 6 }}>
        인스타 스토리에 딱 맞는 크기예요. 기록 내용(메모·기분)은 들어가지 않아요.
      </T>

      {/* 캔버스로 옮길 간 그림 (화면에는 안 보임) */}
      <View nativeID={SHARE_LIVER_ID} style={s.hidden} aria-hidden>
        <LiverArt mood={mood} size={360} />
      </View>

      <View style={s.preview}>
        {url ? (
          <Image source={{ uri: url }} style={s.img} accessibilityLabel="자랑 카드 미리보기" />
        ) : Platform.OS === 'web' ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <Text style={s.soon}>앱 버전에서는 곧 열려요.</Text>
        )}
      </View>

      <Button title={Platform.OS === 'web' ? '이미지 저장 · 공유하기' : '곧 열려요'} onPress={onShare} disabled={!url || busy} style={{ marginTop: 18 }} />
      {msg ? <Text style={s.msg}>{msg}</Text> : null}
    </Screen>
  );
}

const s = StyleSheet.create({
  hidden: { position: 'absolute', left: -9999, top: 0, opacity: 0 },
  preview: {
    marginTop: 16,
    alignSelf: 'center',
    width: 270,
    height: 480,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 12px 36px rgba(80, 40, 30, 0.14)',
  },
  img: { width: 270, height: 480 },
  soon: { fontFamily: fonts.bold, fontSize: 15, color: colors.sub },
  msg: { fontFamily: fonts.regular, fontSize: 13.5, color: colors.sub, textAlign: 'center', marginTop: 12 },
});
