import { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { T } from './T';
import { c, r } from './tokens';

type Kind = 'primary' | 'secondary' | 'dark' | 'text';
type Size = 'lg' | 'md' | 'sm';

const H: Record<Size, number> = { lg: 56, md: 48, sm: 36 };

/** 버튼: primary(쑥색) · secondary(회색) · dark(검정) · text(글자만) */
export function Btn({
  title,
  onPress,
  kind = 'primary',
  size = 'lg',
  disabled,
  busy,
  left,
  style,
  label,
}: {
  title: string;
  onPress: () => void;
  kind?: Kind;
  size?: Size;
  disabled?: boolean;
  busy?: boolean;
  left?: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** 화면 읽기용 이름 (기본은 title) */
  label?: string;
}) {
  const bg = kind === 'primary' ? c.brand : kind === 'secondary' ? c.fill : kind === 'dark' ? c.ink : 'transparent';
  const pressedBg = kind === 'primary' ? c.brandPress : kind === 'secondary' ? '#E6E9E4' : kind === 'dark' ? '#000000' : c.fill;
  const fg = kind === 'primary' || kind === 'dark' ? c.white : kind === 'secondary' ? c.ink : c.ink2;
  const off = disabled || busy;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? title}
      accessibilityState={{ disabled: !!off, busy: !!busy }}
      onPress={onPress}
      disabled={off}
      style={({ pressed }) => [
        s.base,
        { height: H[size], borderRadius: size === 'sm' ? r.sm : r.md, backgroundColor: pressed && !off ? pressedBg : bg },
        size === 'sm' && { paddingHorizontal: 14 },
        disabled && { opacity: 0.38 },
        style,
      ]}
    >
      {busy ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={s.row}>
          {left}
          <T v={size === 'sm' ? 'captionStrong' : size === 'md' ? 'calloutStrong' : 'title3'} color={fg}>
            {title}
          </T>
        </View>
      )}
    </Pressable>
  );
}

const s = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
