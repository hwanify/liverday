import { Redirect } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import type { LiverMood } from '../components/Liver';
import { BackLink, Button, Screen, T } from '../components/ui';
import { ShareStage } from '../features/share/ShareStage';
import type { CardData, StageHandle } from '../features/share/types';
import { bottles, won } from '../lib/format';
import { colors, fonts } from '../lib/theme';
import { useAppStore } from '../state/AppStore';

/** 자랑 카드: 인스타 스토리 크기 이미지로 저장·공유 (웹은 canvas, 앱은 view-shot) */
export default function Share() {
  const { loaded, data, stats } = useAppStore();
  const stage = useRef<StageHandle>(null);
  const [ready, setReady] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const mood: LiverMood = !stats ? 2 : stats.hangover ? 'hangover' : stats.level >= 2 ? stats.level : 2;
  const card = useMemo<CardData | null>(() => {
    if (!stats) return null;
    const zero = stats.streak === 0;
    return {
      big: zero ? stats.totalRestDays : stats.streak,
      unit: zero ? '일' : '일째',
      caption: zero ? '지금까지 같이 쉰 날' : '연속 간 쉬는 날',
      money: won(stats.savedMoney),
      bottles: `${bottles(stats.savedBottles)}병`,
      restDays: `${stats.totalRestDays}일`,
    };
  }, [stats]);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  if (!data.settings || !stats) return <Redirect href="/onboarding" />;

  async function onShare() {
    if (!stage.current || busy) return;
    setBusy(true);
    setMsg(null);
    const r = await stage.current.share();
    setBusy(false);
    if (r === 'downloaded') setMsg('이미지를 저장했어요. 사진첩이나 다운로드 폴더를 확인해 주세요.');
    if (r === 'failed') setMsg('이미지를 만들지 못했어요. 잠시 뒤 다시 해볼래요?');
  }

  return (
    <Screen>
      <BackLink title="자랑 카드" />
      <T variant="sub" style={{ marginTop: 6 }}>
        인스타 스토리에 딱 맞는 크기예요. 기록 내용(메모·기분)은 들어가지 않아요.
      </T>

      <ShareStage ref={stage} data={card} mood={mood} onReady={setReady} />

      <Button
        title={Platform.OS === 'web' ? '이미지 저장 · 공유하기' : '이미지 공유하기'}
        onPress={onShare}
        disabled={!ready || busy}
        style={{ marginTop: 18 }}
      />
      {msg ? <Text style={s.msg}>{msg}</Text> : null}
    </Screen>
  );
}

const s = StyleSheet.create({
  msg: { fontFamily: fonts.regular, fontSize: 13.5, color: colors.sub, textAlign: 'center', marginTop: 12 },
});
