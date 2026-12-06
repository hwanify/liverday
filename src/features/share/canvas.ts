/**
 * 웹: 캔버스에 직접 그린다 (1080×1920, 인스타 스토리 크기).
 * 글자는 이미 불러온 Pretendard로, 간 그림은 화면에 숨겨 둔 SVG를 이미지로 바꿔서.
 */
import { CARD_FOOTER, CARD_H, CARD_W, CardData, CardTheme, RECEIPT_NOTE, SHARE_LIVER_ID, ShareResult, STARS, THEMES } from './types';

const W = CARD_W;
const H = CARD_H;

function liverImage(): Promise<HTMLImageElement | null> {
  const host = document.getElementById(SHARE_LIVER_ID);
  const svg = host?.querySelector('svg');
  if (!svg) return Promise.resolve(null);
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', '720');
  clone.setAttribute('height', String(Math.round((720 * 200) / 230)));
  clone.removeAttribute('style');
  const src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(clone));
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function dashed(ctx: CanvasRenderingContext2D, x1: number, x2: number, y: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 12]);
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.stroke();
  ctx.restore();
}

export async function renderCard(d: CardData, t: CardTheme = THEMES[0]): Promise<string | null> {
  if (typeof document === 'undefined') return null;
  try {
    await Promise.all([
      document.fonts.load('100px "Pretendard-ExtraBold"'),
      document.fonts.load('100px "Pretendard-Bold"'),
      document.fonts.load('100px "Pretendard-Regular"'),
    ]);
  } catch {
    // 글꼴을 못 불러와도 기본 글꼴로 그린다
  }
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, t.bg[0]);
  bg.addColorStop(0.55, t.bg[1]);
  bg.addColorStop(1, t.bg[2]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  if (t.stars) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    for (const [sx, sy, r] of STARS) {
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = t.accent;
  ctx.font = '44px "Pretendard-ExtraBold"';
  ctx.fillText('간쉬는날', W / 2, 170);

  const liver = await liverImage();
  if (liver) ctx.drawImage(liver, (W - 720) / 2, 220, 720, Math.round((720 * 200) / 230));

  // 큰 숫자 + 단위
  const num = String(d.big);
  ctx.font = '300px "Pretendard-ExtraBold"';
  const nw = ctx.measureText(num).width;
  ctx.font = '96px "Pretendard-ExtraBold"';
  const uw = ctx.measureText(d.unit).width;
  const gap = 18;
  const start = (W - (nw + gap + uw)) / 2;
  ctx.textAlign = 'left';
  ctx.fillStyle = t.ink;
  ctx.font = '300px "Pretendard-ExtraBold"';
  ctx.fillText(num, start, 1150);
  ctx.font = '96px "Pretendard-ExtraBold"';
  ctx.fillText(d.unit, start + nw + gap, 1150);
  ctx.textAlign = 'center';
  ctx.fillStyle = t.sub;
  ctx.font = '52px "Pretendard-Bold"';
  ctx.fillText(d.caption, W / 2, 1240);

  // 간 영수증
  const x = 110;
  const y = 1320;
  const w = W - 220;
  const h = 460;
  ctx.save();
  ctx.shadowColor = 'rgba(80, 40, 30, 0.10)';
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = t.receipt;
  roundRect(ctx, x, y, w, h, 48);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = t.receiptInk;
  ctx.font = '42px "Pretendard-ExtraBold"';
  ctx.fillText('간 영수증', W / 2, y + 86);
  dashed(ctx, x + 50, x + w - 50, y + 126, t.dash);
  const rows: [string, string][] = [
    ['아낀 술값', d.money],
    ['안 마신 소주', d.bottles],
    ['같이 쉰 날', d.restDays],
  ];
  rows.forEach(([k, v], i) => {
    const ry = y + 196 + i * 70;
    ctx.textAlign = 'left';
    ctx.fillStyle = t.receiptSub;
    ctx.font = '40px "Pretendard-Regular"';
    ctx.fillText(k, x + 60, ry);
    ctx.textAlign = 'right';
    ctx.fillStyle = i === 0 ? t.money : t.receiptInk;
    ctx.font = '46px "Pretendard-ExtraBold"';
    ctx.fillText(v, x + w - 60, ry);
  });
  dashed(ctx, x + 50, x + w - 50, y + 376, t.dash);
  ctx.textAlign = 'center';
  ctx.fillStyle = t.receiptSub;
  ctx.font = '32px "Pretendard-Regular"';
  ctx.fillText(RECEIPT_NOTE, W / 2, y + 428);

  ctx.fillStyle = t.footer;
  ctx.font = '32px "Pretendard-Bold"';
  ctx.fillText(CARD_FOOTER, W / 2, 1860);

  return canvas.toDataURL('image/png');
}

/** 폰 브라우저면 공유 창, 아니면 파일로 내려받기 */
export async function shareCard(dataUrl: string): Promise<ShareResult> {
  const blob = await (await fetch(dataUrl)).blob();
  const file = new File([blob], 'ganswineunnal.png', { type: 'image/png' });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: '간쉬는날' });
      return 'shared';
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') return 'shared';
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ganswineunnal.png';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return 'downloaded';
}
