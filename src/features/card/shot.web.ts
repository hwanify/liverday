import type { ComponentRef } from 'react';
import type { View } from 'react-native';

type Node = ComponentRef<typeof View> | null;

/** 찍어 둔 그림 */
export type Shot = { file: File };
export type Sent = 'shared' | 'saved' | 'cancelled' | 'failed';

/** 보내는 그림의 가로 픽셀 */
export const OUT_W = 1080;

const NAME = 'baegilrupa.png';

/** 이 브라우저가 그림 파일을 공유 창으로 보낼 수 있는지 (폰 브라우저는 되고, 컴퓨터는 대개 안 된다) */
function canSend(file: File): boolean {
  try {
    return typeof navigator !== 'undefined' && typeof navigator.share === 'function' && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });
  } catch {
    return false;
  }
}

export const SEND_LABEL = typeof File !== 'undefined' && canSend(new File([''], NAME, { type: 'image/png' })) ? '보내기' : '그림 저장';

/** 웹: 화면에 그린 카드를 그대로 PNG로 옮긴다. 그림 도구는 이때 처음 불러온다 */
export async function takeShot(view: Node, _ratio: number): Promise<Shot | null> {
  const el = view as unknown as HTMLElement | null;
  if (!el || typeof document === 'undefined' || !el.offsetWidth) return null;
  try {
    await document.fonts?.ready;
    const { default: html2canvas } = await import('html2canvas-pro');
    const canvas = await html2canvas(el, { scale: OUT_W / el.offsetWidth, backgroundColor: '#FFFFFF', useCORS: true, logging: false });
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'));
    return blob ? { file: new File([blob], NAME, { type: 'image/png' }) } : null;
  } catch {
    return null;
  }
}

/** 웹: 폰이면 공유 창, 아니면 파일로 내려받기. 공유 창은 누른 그 자리에서만 열 수 있어서 그림은 미리 찍어 둔다 */
export async function sendShot(shot: Shot): Promise<Sent> {
  if (canSend(shot.file)) {
    try {
      await navigator.share({ files: [shot.file] });
      return 'shared';
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') return 'cancelled';
    }
  }
  try {
    const url = URL.createObjectURL(shot.file);
    const a = document.createElement('a');
    a.href = url;
    a.download = NAME;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    return 'saved';
  } catch {
    return 'failed';
  }
}
