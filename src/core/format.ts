/** 162000 → '162,000원' */
export function won(n: number): string {
  return `${Math.round(n).toLocaleString('ko-KR')}원`;
}

/** 짧게: 8,000원 · 16.2만원 · 120만원 · 1.2억원 */
export function wonShort(n: number): string {
  const v = Math.max(0, Math.round(n));
  if (v < 10000) return `${v.toLocaleString('ko-KR')}원`;
  if (v < 100000000) {
    const man = v / 10000;
    return `${man >= 100 ? Math.floor(man).toLocaleString('ko-KR') : trim(Math.floor(man * 10) / 10)}만원`;
  }
  return `${trim(Math.floor(v / 10000000) / 10)}억원`;
}

/** 말하듯이: 133000 → '13만 3천원' · 700000 → '70만원' · 4500 → '4,500원' */
export function wonSay(n: number): string {
  const v = Math.max(0, Math.round(n));
  if (v < 10000 || v >= 100000000) return wonShort(v);
  const man = Math.floor(v / 10000);
  const chon = Math.floor((v % 10000) / 1000);
  return `${man.toLocaleString('ko-KR')}만${chon ? ` ${chon}천` : ''}원`;
}

/** 분 → '45분' · '3시간' · '3시간 20분' · '120시간' */
export function duration(min: number): string {
  const m = Math.max(0, Math.round(min));
  if (m < 60) return `${m}분`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r && h < 10 ? `${h}시간 ${r}분` : `${h.toLocaleString('ko-KR')}시간`;
}

function trim(x: number): string {
  return Number.isInteger(x) ? String(x) : x.toFixed(1);
}

export function digits(s: string): number {
  const n = Number(s.replace(/[^0-9]/g, ''));
  return Number.isFinite(n) ? n : 0;
}
