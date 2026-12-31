/**
 * 디자인 v5 — 루파 친구 4마리.
 * 흰 바탕 + 먹색 버튼 + 습관마다 친구 색 하나(초록·보라·노랑·분홍, ui/buddy.ts). 메인은 초록.
 * 그림자·그라데이션은 홈의 물속 카드에만.
 * 글자색 대비(흰 바탕): ink 17.7:1, ink2 7.7:1, ink3 5.3:1
 */
export const c = {
  bg: '#FFFFFF',
  /** 목록 화면 바탕 */
  band: '#F5F5F8',
  /** 칩·입력칸·빈 칸·부드러운 카드 */
  fill: '#F2F2F5',
  line: '#E8E8EE',
  ink: '#18181B',
  ink2: '#52525B',
  ink3: '#6B6B74',
  /** 꺼진 아이콘·자리 표시 (글자에는 쓰지 않음) */
  mute: '#A1A1AA',
  white: '#FFFFFF',

  /** 주요 버튼: 먹색. 흰 글자 17:1 */
  brand: '#18181B',
  brandPress: '#000000',
  /** 앱 공통 부드러운 강조 = 메인 초록 루파 */
  brandSoft: '#E6F7F1',
  brandInk: '#17725F',

  /** 진주 (1·3·7·14·30·50·100일) */
  pearl: '#F7F2FD',
  pearlShade: '#DACCEF',
  pearlLine: '#B7A4DA',

  /** Pro · 잠금 */
  gold: '#FCD06C',
  goldSoft: '#FFF5DA',
  goldInk: '#8F5400',

  /** 지우기처럼 되돌리기 어려운 것만 */
  warm: '#E5484D',
  warmSoft: '#FDECEC',
  warmInk: '#B4232A',
};

/** 밤(20시~6시) 물속 카드 */
export const night = {
  top: '#1C1F3D',
  bottom: '#2E3266',
  text: '#FFFFFF',
  text2: 'rgba(255,255,255,0.74)',
  track: 'rgba(255,255,255,0.16)',
};

/** 커스텀 폰트는 굵기마다 이름이 따로 있다 (fontWeight 대신 family) */
export const f = {
  regular: 'Pretendard-Regular',
  semibold: 'Pretendard-SemiBold',
  bold: 'Pretendard-Bold',
};

/** 글자 크기 체계. letterSpacing 은 한글이 너무 벌어져 보이지 않게 살짝 좁힌다 */
export const type = {
  hero: { fontFamily: f.bold, fontSize: 64, lineHeight: 68, letterSpacing: -2.4 },
  display: { fontFamily: f.bold, fontSize: 44, lineHeight: 52, letterSpacing: -1.4 },
  title1: { fontFamily: f.bold, fontSize: 26, lineHeight: 35, letterSpacing: -0.7 },
  title2: { fontFamily: f.bold, fontSize: 20, lineHeight: 28, letterSpacing: -0.5 },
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
