/**
 * 백일곰 디자인 v4 — 깔끔하게.
 * 흰 바탕 + 회색 구역 + 쑥색 한 가지 강조. 그림자·그라데이션은 홈 풍경에만.
 * 글자색 대비: ink 17:1, ink2 6.9:1, ink3 4.8:1 (흰 바탕 기준)
 */
export const c = {
  bg: '#FFFFFF',
  /** 구역 사이 띠, 리스트 화면 바탕 */
  band: '#F3F5F1',
  /** 칩·입력칸·빈 칸 */
  fill: '#F1F3EF',
  line: '#E8EBE6',
  ink: '#1B1D1A',
  ink2: '#565C57',
  ink3: '#6E746F',
  /** 꺼진 아이콘·자리 표시 (글자에는 쓰지 않음) */
  mute: '#B4BAB5',
  white: '#FFFFFF',

  /** 쑥색: 주요 버튼·채운 마늘. 흰 글자 4.9:1 */
  brand: '#2A8050',
  brandPress: '#236B43',
  brandSoft: '#E8F3EC',
  brandInk: '#1E6B42',

  /** 황금 마늘 */
  gold: '#F2B33D',
  goldSoft: '#FFF3D6',
  goldInk: '#8A5A00',

  /** 위로(했어) — 꾸짖지 않는 따뜻한 색 */
  warm: '#E9785F',
  warmSoft: '#FDEEEA',
  warmInk: '#A8442E',

  garlic: '#FBF7EF',
  garlicLine: '#C9B6DA',
};

/** 커스텀 폰트는 굵기마다 이름이 따로 있다 (fontWeight 대신 family) */
export const f = {
  regular: 'Pretendard-Regular',
  semibold: 'Pretendard-SemiBold',
  bold: 'Pretendard-Bold',
};

/** 글자 크기 체계. letterSpacing 은 한글이 너무 벌어져 보이지 않게 살짝 좁힌다 */
export const type = {
  display: { fontFamily: f.bold, fontSize: 48, lineHeight: 56, letterSpacing: -1.2 },
  title1: { fontFamily: f.bold, fontSize: 26, lineHeight: 35, letterSpacing: -0.6 },
  title2: { fontFamily: f.bold, fontSize: 20, lineHeight: 28, letterSpacing: -0.4 },
  title3: { fontFamily: f.semibold, fontSize: 17, lineHeight: 24, letterSpacing: -0.3 },
  body: { fontFamily: f.regular, fontSize: 16, lineHeight: 24, letterSpacing: -0.2 },
  bodyStrong: { fontFamily: f.semibold, fontSize: 16, lineHeight: 24, letterSpacing: -0.2 },
  callout: { fontFamily: f.regular, fontSize: 15, lineHeight: 22, letterSpacing: -0.2 },
  calloutStrong: { fontFamily: f.semibold, fontSize: 15, lineHeight: 22, letterSpacing: -0.2 },
  caption: { fontFamily: f.regular, fontSize: 13, lineHeight: 18, letterSpacing: -0.1 },
  captionStrong: { fontFamily: f.semibold, fontSize: 13, lineHeight: 18, letterSpacing: -0.1 },
  micro: { fontFamily: f.semibold, fontSize: 11, lineHeight: 14, letterSpacing: 0 },
} as const;

export type TypeName = keyof typeof type;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, page: 20 };

export const r = { sm: 10, md: 14, lg: 20, xl: 28, pill: 999 };

/** 화면 최대 폭 (웹에서 넓은 화면일 때 가운데 정렬) */
export const MAX_W = 480;
