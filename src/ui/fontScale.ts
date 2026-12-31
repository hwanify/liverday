import { useWindowDimensions } from 'react-native';

/** 폰 설정에서 글자를 키워도 여기까지만 따라 키운다. 그 위로는 화면이 깨져서 (T 와 입력 칸이 같이 쓴다) */
export const FONT_CAP = 1.35;

/** 지금 글자 배율 (1 ~ FONT_CAP). 글자에 맞춰 폭을 늘리거나 그림을 뺄 때 쓴다. 웹은 늘 1 */
export function useFontScale(): number {
  const { fontScale } = useWindowDimensions();
  return Math.min(Math.max(fontScale || 1, 1), FONT_CAP);
}
