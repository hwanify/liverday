/** 위험 신호가 보이면 AI 답 대신 고정 안내 + 상담 전화 (서버와 상관없이 기기에서 먼저 확인) */
const CRISIS = /죽고\s*싶|죽을래|죽어버리|자살|자해|사라지고\s*싶|살기\s*싫|끝내고\s*싶|목숨/;

export function isCrisis(text: string): boolean {
  return CRISIS.test(text);
}

export const CRISIS_REPLY =
  '그런 마음까지 말해줘서 고마워. 지금은 나보다 사람 목소리가 더 필요해. 정신건강위기상담 1577-0199나 자살예방상담 109에 전화하면 24시간 누군가 받아줘. 급하면 119도 괜찮아. 나는 여기 있을게.';
