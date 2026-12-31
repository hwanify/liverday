import { ReactNode } from 'react';
import { StyleProp, Text, TextProps, TextStyle } from 'react-native';
import { FONT_CAP } from './fontScale';
import { c, type, TypeName } from './tokens';

/** 글자. v 로 크기 체계를 고르고, color 로 색만 바꾼다 */
export function T({
  v = 'body',
  color = c.ink,
  align,
  style,
  children,
  ...rest
}: {
  v?: TypeName;
  color?: string;
  align?: TextStyle['textAlign'];
  style?: StyleProp<TextStyle>;
  children: ReactNode;
} & Omit<TextProps, 'style'>) {
  return (
    <Text maxFontSizeMultiplier={FONT_CAP} {...rest} style={[type[v], { color }, align ? { textAlign: align } : null, style]}>
      {children}
    </Text>
  );
}
