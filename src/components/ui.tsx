import { ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, MAX_WIDTH, radius } from '../lib/theme';

export function Screen({ children, scroll = true }: { children: ReactNode; scroll?: boolean }) {
  const body = <View style={s.inner}>{children}</View>;
  return (
    <SafeAreaView style={s.safe} edges={['top', 'left', 'right']}>
      {scroll ? (
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
          {body}
        </ScrollView>
      ) : (
        body
      )}
    </SafeAreaView>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>;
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
  variant?: 'primary' | 'ghost' | 'soft';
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
        variant === 'soft' && s.btnSoft,
        variant === 'ghost' && s.btnGhost,
        (pressed || disabled) && { opacity: disabled ? 0.4 : 0.8 },
        style,
      ]}
    >
      <Text
        style={[
          s.btnText,
          variant === 'primary' ? { color: '#fff' } : { color: colors.primaryDark },
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
}) {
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

export function RoundButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [s.round, (pressed || disabled) && { opacity: disabled ? 0.3 : 0.7 }]}
    >
      <Text style={s.roundText}>{label}</Text>
    </Pressable>
  );
}

export function T({
  children,
  style,
  variant = 'body',
}: {
  children: ReactNode;
  style?: StyleProp<TextStyle>;
  variant?: 'title' | 'h2' | 'body' | 'sub' | 'small';
}) {
  return <Text style={[s.text, s[variant], style]}>{children}</Text>;
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { flexGrow: 1, alignItems: 'center', paddingBottom: 40 },
  inner: { width: '100%', maxWidth: MAX_WIDTH, paddingHorizontal: 20, alignSelf: 'center' },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 18,
    shadowColor: '#C9A49B',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  btn: {
    minHeight: 54,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  btnPrimary: { backgroundColor: colors.primary },
  btnSoft: { backgroundColor: colors.primarySoft },
  btnGhost: { backgroundColor: 'transparent' },
  btnText: { fontSize: 17, fontWeight: '700' },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.bg,
    borderWidth: 1.5,
    borderColor: colors.line,
  },
  chipOn: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  chipText: { fontSize: 15, color: colors.sub, fontWeight: '600' },
  chipTextOn: { color: colors.primaryDark },
  round: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundText: { fontSize: 22, fontWeight: '700', color: colors.primaryDark, lineHeight: 26 },
  text: { color: colors.text },
  title: { fontSize: 26, fontWeight: '800', lineHeight: 34 },
  h2: { fontSize: 18, fontWeight: '700', lineHeight: 26 },
  body: { fontSize: 16, lineHeight: 24 },
  sub: { fontSize: 14, color: colors.sub, lineHeight: 21 },
  small: { fontSize: 12, color: colors.sub, lineHeight: 18 },
});
