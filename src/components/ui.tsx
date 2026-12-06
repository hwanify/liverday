import { router } from 'expo-router';
import { ReactNode, useId } from 'react';
import { Pressable, ScrollView, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { colors, fonts, MAX_WIDTH, radius, shadow } from '../lib/theme';

type Tint = 'warm' | 'violet' | 'plain';
const TINT: Record<Tint, [string, string]> = {
  warm: [colors.bgTop, colors.bg],
  violet: ['#E6E2FF', colors.violetBg],
  plain: [colors.bg, colors.bg],
};

/** 위쪽이 은은하게 물든 배경 */
function Backdrop({ tint }: { tint: Tint }) {
  const [a, b] = TINT[tint];
  const id = `bd${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: b }]}>
      <Svg width="100%" height={460} style={{ position: 'absolute', top: 0, left: 0 }}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={a} />
            <Stop offset="1" stopColor={b} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="460" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

/** 화면 틀. 탭 화면이면 edges에 bottom을 빼고, 단독 화면이면 넣는다 */
export function Screen({
  children,
  scroll = true,
  tint = 'warm',
  bottom = true,
}: {
  children: ReactNode;
  scroll?: boolean;
  tint?: Tint;
  /** 아래 안전 영역까지 이 화면이 책임질지 (탭 화면은 false) */
  bottom?: boolean;
}) {
  const body = <View style={[s.inner, !scroll && { flex: 1 }]}>{children}</View>;
  return (
    <View style={{ flex: 1 }}>
      <Backdrop tint={tint} />
      <SafeAreaView style={{ flex: 1 }} edges={bottom ? ['top', 'left', 'right', 'bottom'] : ['top', 'left', 'right']}>
        {scroll ? (
          <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {body}
          </ScrollView>
        ) : (
          body
        )}
      </SafeAreaView>
    </View>
  );
}

export function Card({ children, style, tone = 'white' }: { children: ReactNode; style?: StyleProp<ViewStyle>; tone?: 'white' | 'soft' | 'violet' | 'dark' }) {
  return (
    <View
      style={[
        s.card,
        tone === 'soft' && { backgroundColor: colors.primarySoft, boxShadow: 'none' },
        tone === 'violet' && { backgroundColor: colors.violet },
        tone === 'dark' && { backgroundColor: colors.ink },
        style,
      ]}
    >
      {children}
    </View>
  );
}

type BtnVariant = 'primary' | 'dark' | 'soft' | 'outline' | 'ghost';

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
  style,
  accessibilityLabel,
}: {
  title: string;
  onPress: () => void;
  variant?: BtnVariant;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}) {
  const fg = variant === 'primary' || variant === 'dark' ? colors.white : variant === 'soft' ? colors.primaryDark : colors.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        s.btn,
        variant === 'primary' && { backgroundColor: colors.primary, boxShadow: '0 8px 20px rgba(255, 93, 79, 0.28)' },
        variant === 'dark' && { backgroundColor: colors.ink },
        variant === 'soft' && { backgroundColor: colors.primarySoft },
        variant === 'outline' && { backgroundColor: colors.card, borderWidth: 1.5, borderColor: colors.line },
        variant === 'ghost' && { minHeight: 44 },
        disabled && { opacity: 0.4, boxShadow: 'none' },
        pressed && !disabled && { transform: [{ scale: 0.98 }], opacity: 0.92 },
        style,
      ]}
    >
      <Text style={[s.btnLabel, { color: fg }, variant === 'ghost' && { color: colors.sub, fontSize: 15 }]}>{title}</Text>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress} style={[s.chip, selected && s.chipOn]}>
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

/** 동그란 뒤로가기 (웹에서 바로 열었을 때는 홈으로) */
export function BackLink({ title, onPress }: { title?: string; onPress?: () => void }) {
  return (
    <View style={s.backRow}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="뒤로"
        onPress={onPress ?? (() => (router.canGoBack() ? router.back() : router.replace('/')))}
        style={({ pressed }) => [s.back, pressed && { opacity: 0.7 }]}
        hitSlop={8}
      >
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.ink} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
          <Path d="M15 5l-7 7 7 7" />
        </Svg>
      </Pressable>
      {title ? <Text style={s.backTitle}>{title}</Text> : null}
    </View>
  );
}

export function Rule({ style }: { strong?: boolean; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ height: 1, backgroundColor: colors.line }, style]} />;
}

/** 진행 링 */
export function Ring({
  size,
  stroke = 12,
  progress,
  color = colors.primary,
  track = 'rgba(255, 93, 79, 0.12)',
  children,
}: {
  size: number;
  stroke?: number;
  progress: number;
  color?: string;
  track?: string;
  children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, progress));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        {p > 0 ? (
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={color}
            strokeWidth={stroke}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${c * p} ${c}`}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        ) : null}
      </Svg>
      {children}
    </View>
  );
}

type Variant = 'display' | 'title' | 'h2' | 'body' | 'bodyBold' | 'sub' | 'small' | 'label';

export function T({ children, style, variant = 'body' }: { children: ReactNode; style?: StyleProp<TextStyle>; variant?: Variant }) {
  return <Text style={[s.text, s[variant], style]}>{children}</Text>;
}

const s = StyleSheet.create({
  scroll: { flexGrow: 1, paddingBottom: 40 },
  inner: { width: '100%', maxWidth: MAX_WIDTH, paddingHorizontal: 20, alignSelf: 'center' },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 20, ...shadow },
  btn: { minHeight: 56, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  btnLabel: { fontFamily: fonts.bold, fontSize: 17 },
  chip: {
    minHeight: 42,
    paddingHorizontal: 16,
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.line,
  },
  chipOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { fontFamily: fonts.bold, fontSize: 15, color: colors.ink },
  chipTextOn: { color: colors.white },
  step: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  stepText: { fontFamily: fonts.bold, fontSize: 24, color: colors.ink, lineHeight: 28 },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 10, paddingBottom: 4 },
  back: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center', ...shadow },
  backTitle: { fontFamily: fonts.bold, fontSize: 17, color: colors.ink },
  text: { color: colors.ink, fontFamily: fonts.regular },
  display: { fontFamily: fonts.heavy, fontSize: 28, lineHeight: 37, letterSpacing: -0.7 },
  title: { fontFamily: fonts.heavy, fontSize: 22, lineHeight: 30, letterSpacing: -0.5 },
  h2: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 26, letterSpacing: -0.3 },
  body: { fontSize: 16, lineHeight: 25 },
  bodyBold: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 25 },
  sub: { fontSize: 14.5, lineHeight: 22, color: colors.sub },
  small: { fontSize: 12.5, lineHeight: 18, color: colors.sub },
  label: { fontFamily: fonts.bold, fontSize: 13, color: colors.sub, letterSpacing: 0.2 },
});
