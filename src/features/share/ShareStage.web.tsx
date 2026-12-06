import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, View } from 'react-native';
import { LiverArt } from '../../components/Liver';
import { colors } from '../../lib/theme';
import { renderCard, shareCard } from './canvas';
import type { StageProps } from './ShareStage';
import { SHARE_LIVER_ID } from './types';

/** 웹: 숨겨 둔 간 SVG + 캔버스로 PNG를 만들고, 폰 브라우저 공유 창 또는 내려받기 */
export function ShareStage({ data, mood, theme, ref, onReady }: StageProps) {
  const [url, setUrl] = useState<string | null>(null);
  const ready = useRef(onReady);
  ready.current = onReady;

  useEffect(() => {
    if (!data) return;
    let alive = true;
    // 숨겨 둔 간 그림이 그려진 다음에 캔버스로 옮긴다
    const t = setTimeout(async () => {
      const u = await renderCard(data, theme);
      if (!alive) return;
      setUrl(u);
      ready.current(Boolean(u));
    }, 300);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [data, theme]);

  useImperativeHandle(ref, () => ({ share: async () => (url ? shareCard(url) : 'failed') }), [url]);

  return (
    <>
      <View nativeID={SHARE_LIVER_ID} style={s.hidden} aria-hidden>
        <LiverArt mood={mood} size={360} />
      </View>
      <View style={s.preview}>
        {url ? <Image source={{ uri: url }} style={s.img} accessibilityLabel="자랑 카드 미리보기" /> : <ActivityIndicator color={colors.primary} />}
      </View>
    </>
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
});
