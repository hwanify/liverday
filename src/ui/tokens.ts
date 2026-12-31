/**
 * 디자인 v13 — 흰 종이 + 수조 하나 + 글자 (docs/v13/CLEAN.md).
 * 상자·알약·아이콘 칸으로 나누지 않는다. 글자 크기와 여백, 가는 선으로만 나눈다.
 * 색은 수조 안에만. 그라데이션·그림자는 쓰지 않는다.
 * 글자색 대비(흰 바탕): ink 17.7:1, ink2 7.7:1, ink3 5.3:1
 */
export const c = {
  bg: '#FFFFFF',
  /** 보조 버튼·말풍선·눌렀을 때 */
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

  /** 안 됐다는 알림 글자에만 */
  warmInk: '#B4232A',
};

/** 수조: 물·모래·수초. 습관이 무엇이든 같은 물이라 루파 색이 또렷하다 */
export const water = {
  day: { water: '#D8EBF2', sand: '#F1E6D2', shade: '#E3D5BB', weed: '#A3D0BF', bubble: 'rgba(255,255,255,0.75)' },
  /** 밤 20시~6시 */
  night: { water: '#262B52', sand: '#3A4071', shade: '#2F355F', weed: '#4B5593', bubble: 'rgba(255,255,255,0.22)' },
};

/** 커스텀 폰트는 굵기마다 이름이 따로 있다 (fontWeight 대신 family) */
export const f = {
  regular: 'Pretendard-Regular',
  semibold: 'Pretendard-SemiBold',
  bold: 'Pretendard-Bold',
};

/** 글자 크기 체계. letterSpacing 은 한글이 너무 벌어져 보이지 않게 살짝 좁힌다 */
export const type = {
  hero: { fontFamily: f.bold, fontSize: 92, lineHeight: 100, letterSpacing: -4 },
  display: { fontFamily: f.bold, fontSize: 38, lineHeight: 50, letterSpacing: -1.2 },
  title1: { fontFamily: f.bold, fontSize: 26, lineHeight: 35, letterSpacing: -0.7 },
  title2: { fontFamily: f.bold, fontSize: 20, lineHeight: 28, letterSpacing: -0.5 },
  button: { fontFamily: f.semibold, fontSize: 18, lineHeight: 26, letterSpacing: -0.3 },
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

export const r = { sm: 10, md: 14 };

/** 화면 최대 폭 (웹에서 넓은 화면일 때 가운데 정렬) */
export const MAX_W = 480;
