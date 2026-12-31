/**
 * 선 아이콘 (24×24, 선 굵기 1.8, 둥근 끝). 이모지 대신 직접 그린 것.
 * fill: true 인 조각만 색을 채운다.
 */
export type Shape =
  | { d: string; fill?: boolean }
  | { circle: [number, number, number]; fill?: boolean }
  | { rect: [number, number, number, number, number]; fill?: boolean };

export const ICONS = {

  share: [{ d: 'M12 14.5v-11M8 7.5l4-4 4 4' }, { d: 'M5 11.5V18a2.5 2.5 0 0 0 2.5 2.5h9A2.5 2.5 0 0 0 19 18v-6.5' }],
  chevronRight: [{ d: 'M9.5 5.5 16 12l-6.5 6.5' }],
  chevronLeft: [{ d: 'M14.5 5.5 8 12l6.5 6.5' }],
  check: [{ d: 'M5 12.5l4.5 4.5L19 7.5' }],
  close: [{ d: 'M6.5 6.5l11 11M17.5 6.5l-11 11' }],
  phone: [{ d: 'M6.6 3.5h2.7l1.5 4-2.1 1.3a11 11 0 0 0 6.5 6.5l1.3-2.1 4 1.5v2.7a2 2 0 0 1-2.2 2A16.6 16.6 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z' }],
  arrowUp: [{ d: 'M12 19V5.5M6 11l6-6 6 6' }],
} satisfies Record<string, Shape[]>;

export type IconName = keyof typeof ICONS;
