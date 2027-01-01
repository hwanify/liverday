import { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from './Icon';
import { T } from './T';
import { c, MAX_W } from './tokens';

/**
 * 화면 틀: 위쪽 줄(뒤로 · 가운데 제목 · 오른쪽) + 내용 + 아래 고정 버튼.
 * tab 이면 아래 안전 영역은 탭 바가 맡는다.
 */
export function Page({
  children,
  onBack,
  title,
  right,
  bottom,
  scroll = true,
  tab = false,
  bg = c.bg,
  header = true,
}: {
  children: ReactNode;
  onBack?: () => void;
  title?: string;
  right?: ReactNode;
  bottom?: ReactNode;
  scroll?: boolean;
  tab?: boolean;
  bg?: string;
  header?: boolean;
}) {
  const body = <View style={[s.inner, !scroll && { flex: 1 }]}>{children}</View>;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }} edges={tab ? ['top', 'left', 'right'] : ['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {header ? (
          <View style={s.header}>
            <View style={s.side}>
              {onBack ? (
                <Pressable accessibilityRole="button" accessibilityLabel="뒤로" onPress={onBack} hitSlop={10} style={s.back}>
                  <Icon name="chevronLeft" size={26} color={c.ink} />
                </Pressable>
              ) : null}
            </View>
            <View style={{ flex: 1, alignItems: 'center' }}>
              {title ? (
                <T v="title3" numberOfLines={1}>
                  {title}
                </T>
              ) : null}
            </View>
            <View style={[s.side, { alignItems: 'flex-end' }]}>{right}</View>
          </View>
        ) : null}
        {scroll ? (
          <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} alwaysBounceVertical={false}>
            {body}
          </ScrollView>
        ) : (
          body
        )}
        {bottom ? (
          <View style={s.bottomWrap}>
            <View style={s.bottom}>{bottom}</View>
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  header: { height: 48, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, width: '100%', maxWidth: MAX_W, alignSelf: 'center' },
  side: { width: 64, justifyContent: 'center' },
  back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  scroll: { flexGrow: 1, alignItems: 'center' },
  inner: { width: '100%', maxWidth: MAX_W, paddingBottom: 24 },
  bottomWrap: { alignItems: 'center', backgroundColor: 'transparent' },
  bottom: { width: '100%', maxWidth: MAX_W, paddingHorizontal: 24, paddingTop: 8, paddingBottom: 12 },
});
