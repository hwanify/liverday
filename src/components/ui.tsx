import { router } from 'expo-router';
import { ReactNode } from 'react';
import { Pressable, ScrollView, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, MAX_WIDTH, radius } from '../lib/theme';

/** 화면 틀. overlay는 스크롤과 상관없이 아래쪽에 떠 있는 버튼 자리 */
export function Screen({
  children,
  scroll = true,
  overlay,
}: {
  children: ReactNode;
  scroll?: boolean;
  overlay?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const body = <View style={s.inner}>{children}</View>;
  return (
    <SafeAreaView style={s.safe} edges={['top', 'left', 'right']}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[s.scroll, { paddingBottom: (overlay ? 104 : 36) + insets.bottom }]}
          keyboardShouldPersistTaps="handled"
        >
          {body}
        </ScrollView>
      ) : (
        body
      )}
      {overlay ? (
        <View style={[s.overlay, { pointerEvents: 'box-none' }]}>
          <View style={[s.overlayInner, { paddingBottom: 18 + insets.bottom, pointerEvents: 'box-none' }]}>{overlay}</View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'text';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        s.btn,
        variant === 'primary' && s.btnPrimary,
        variant === 'outline' && s.btnOutline,
        variant === 'text' && s.btnText,
        (pressed || disabled) && { opacity: disabled ? 0.35 : 0.75 },
        style,
      ]}
    >
      <Text
        style={[
          s.btnLabel,
          variant === 'primary' ? { color: colors.white } : { color: colors.ink },
          variant === 'text' && s.btnLabelText,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[s.chip, selected && s.chipOn]}
    >
      <Text style={[s.chipText, selected && s.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

export function StepButton({
  label,
  onPress,
  disabled,
  accessibilityLabel,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  accessibilityLabel: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [s.step, (pressed || disabled) && { opacity: disabled ? 0.3 : 0.7 }]}
    >
      <Text style={s.stepText}>{label}</Text>
    </Pressable>
  );
}

/** ← 돌아가기 (웹에서 바로 열었을 때는 홈으로) */
export function BackLink({ label = '← 돌아가기' }: { label?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      style={s.back}
      hitSlop={12}
    >
      <Text style={s.backText}>{label}</Text>
    </Pressable>
  );
}

/** 잉크로 그은 가로줄 */
export function Rule({ strong, style }: { strong?: boolean; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ height: strong ? 1.5 : 1, backgroundColor: strong ? colors.ink : colors.line }, style]} />;
}

type Variant = 'display' | 'title' | 'h2' | 'body' | 'bodyBold' | 'sub' | 'small';

export function T({ children, style, variant = 'body' }: { children: ReactNode; style?: StyleProp<TextStyle>; variant?: Variant }) {
  return <Text style={[s.text, s[variant], style]}>{children}</Text>;
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  scroll: { flexGrow: 1 },
  overlay: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  overlayInner: { width: '100%', maxWidth: MAX_WIDTH, paddingHorizontal: 22, alignItems: 'flex-end' },
  inner: { width: '100%', maxWidth: MAX_WIDTH, paddingHorizontal: 22, alignSelf: 'center' },
  btn: { minHeight: 56, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  btnPrimary: { backgroundColor: colors.ink },
  btnOutline: { borderWidth: 1.5, borderColor: colors.ink, backgroundColor: 'transparent' },
  btnText: { minHeight: 44, paddingHorizontal: 0, alignItems: 'flex-start' },
  btnLabel: { fontFamily: fonts.bold, fontSize: 17 },
  btnLabelText: { textDecorationLine: 'underline', fontSize: 15 },
  chip: {
    minHeight: 40,
    paddingHorizontal: 13,
    justifyContent: 'center',
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.line,
  },
  chipOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { fontFamily: fonts.bold, fontSize: 15, color: colors.ink },
  chipTextOn: { color: colors.white },
  step: {
    width: 46,
    height: 46,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { fontFamily: fonts.bold, fontSize: 22, color: colors.ink, lineHeight: 26 },
  back: { paddingTop: 14, paddingBottom: 4, alignSelf: 'flex-start' },
  backText: { fontFamily: fonts.bold, fontSize: 15, color: colors.sub },
  text: { color: colors.ink, fontFamily: fonts.regular },
  display: { fontFamily: fonts.heavy, fontSize: 27, lineHeight: 36, letterSpacing: -0.6 },
  title: { fontFamily: fonts.heavy, fontSize: 20, lineHeight: 28, letterSpacing: -0.4 },
  h2: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 25 },
  body: { fontSize: 16, lineHeight: 25 },
  bodyBold: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 25 },
  sub: { fontSize: 14, lineHeight: 21, color: colors.sub },
  small: { fontSize: 12, lineHeight: 18, color: colors.sub },
});
