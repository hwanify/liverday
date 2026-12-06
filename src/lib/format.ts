export function won(n: number): string {
  return `${Math.round(n).toLocaleString('ko-KR')}원`;
}

/** 0.5 단위로 보기 좋게 */
export function bottles(n: number): string {
  const r = Math.round(n * 10) / 10;
  return Number.isInteger(r) ? `${r}` : r.toFixed(1);
}

export function digitsOnly(s: string): number {
  const n = Number(s.replace(/[^0-9]/g, ''));
  return Number.isFinite(n) ? n : 0;
}
