import content from '../content/legal.json';

/** 개인정보처리방침 · 이용약관 (앱 화면과 웹 정적 페이지가 같은 legal.json을 쓴다) */
export type LegalId = 'privacy' | 'terms';
export type LegalDoc = { title: string; intro: string; summary: string[]; sections: { h: string; p: string[] }[] };

export const LEGAL_UPDATED: string = content.updated;
export const LEGAL: Record<LegalId, LegalDoc> = { privacy: content.privacy, terms: content.terms };

/** 문의처: 출시 전에 legal.json의 contact를 채운다. 비어 있으면 스토어 연락처로 안내 */
export function contactLine(): string {
  const c = content.contact as string | null;
  return c ? `문의: ${c}` : '문의는 앱 스토어 페이지의 개발자 연락처로 보내 주세요.';
}

export function isLegalId(v: unknown): v is LegalId {
  return v === 'privacy' || v === 'terms';
}
