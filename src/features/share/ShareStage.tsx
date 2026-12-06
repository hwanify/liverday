import * as Sharing from 'expo-sharing';
import { ComponentRef, Ref, useEffect, useImperativeHandle, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import type { LiverMood } from '../../components/Liver';
import { colors } from '../../lib/theme';
import { CardView } from './CardView';
import { CARD_H, CARD_W, CardData, CardTheme, StageHandle } from './types';

export type StageProps = {
  data: CardData | null;
  mood: LiverMood;
  theme: CardTheme;
  ref?: Ref<StageHandle>;
  onReady: (ready: boolean) => void;
};

const PW = 288;
const PH = (PW * CARD_H) / CARD_W;

/** 앱: 카드를 화면에 그대로 그려 두고, 공유할 때 1080×1920 PNG로 찍어서 공유 창 */
export function ShareStage({ data, mood, theme, ref, onReady }: StageProps) {
  const card = useRef<ComponentRef<typeof View>>(null);
  const ready = useRef(onReady);
  ready.current = onReady;

  useEffect(() => {
    ready.current(Boolean(data));
  }, [data]);

  useImperativeHandle(
    ref,
    () => ({
      share: async () => {
        try {
          if (!(await Sharing.isAvailableAsync())) return 'failed';
          const uri = await captureRef(card.current, { format: 'png', width: CARD_W, height: CARD_H, result: 'tmpfile', fileName: 'ganswineunnal' });
          await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: '자랑 카드 공유' });
          return 'shared';
        } catch {
          return 'failed';
        }
      },
    }),
    [],
  );

  return (
    <View style={s.preview}>
      {data ? (
        <View ref={card} collapsable={false}>
          <CardView data={data} mood={mood} width={PW} theme={theme} />
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  preview: {
    marginTop: 16,
    alignSelf: 'center',
    width: PW,
    height: PH,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: colors.card,
    boxShadow: '0 12px 36px rgba(80, 40, 30, 0.14)',
  },
});
