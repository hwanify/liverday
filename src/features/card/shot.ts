import * as Sharing from 'expo-sharing';
import type { ComponentRef } from 'react';
import type { View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

type Node = ComponentRef<typeof View> | null;

/** 찍어 둔 그림 */
export type Shot = { uri: string };
export type Sent = 'shared' | 'saved' | 'cancelled' | 'failed';

/** 보내는 그림의 가로 픽셀 */
export const OUT_W = 1080;
export const SEND_LABEL = '보내기';

/** 앱: 화면에 그린 카드를 PNG 파일로 찍는다 */
export async function takeShot(view: Node, ratio: number): Promise<Shot | null> {
  if (!view) return null;
  try {
    const uri = await captureRef(view, { format: 'png', width: OUT_W, height: Math.round(OUT_W * ratio), result: 'tmpfile', fileName: 'baegilrupa' });
    return { uri };
  } catch {
    return null;
  }
}

/** 앱: 공유 창을 연다 */
export async function sendShot(shot: Shot): Promise<Sent> {
  try {
    if (!(await Sharing.isAvailableAsync())) return 'failed';
    await Sharing.shareAsync(shot.uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: '그림 보내기' });
    return 'shared';
  } catch {
    return 'failed';
  }
}
