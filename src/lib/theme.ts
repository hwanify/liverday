/** 디자인 v3: 밝고 현대적인 카드 UI (코랄 + 따뜻한 화이트 + 보라 포인트) */
export const colors = {
  bg: '#FFF8F5',
  bgTop: '#FFE6DD',
  card: '#FFFFFF',
  ink: '#1F1B2D',
  sub: '#6D6880',
  faint: '#A7A2B4',
  line: '#F1E8E4',
  primary: '#FF5D4F',
  primaryDark: '#E3483B',
  primarySoft: '#FFEAE5',
  peach: '#FFD3C6',
  violet: '#7466F0',
  violetSoft: '#EFEDFF',
  violetBg: '#F6F4FF',
  mint: '#20B486',
  mintSoft: '#E1F6EE',
  sun: '#FFC63D',
  sunSoft: '#FFF3D4',
  sky: '#BFE3F2',
  white: '#FFFFFF',
};

/** 커스텀 폰트는 굵기마다 family 이름이 따로 있다 (fontWeight 쓰지 않기) */
export const fonts = {
  regular: 'Pretendard-Regular',
  bold: 'Pretendard-Bold',
  heavy: 'Pretendard-ExtraBold',
};

export const radius = { sm: 12, md: 18, lg: 24, pill: 999 };

/** 카드 그림자 (웹·네이티브 공통 boxShadow) */
export const shadow = { boxShadow: '0 6px 24px rgba(80, 40, 30, 0.07)' } as const;

export const MAX_WIDTH = 480;
