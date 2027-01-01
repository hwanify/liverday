import { ReactNode, useEffect, useRef } from 'react';
import { Animated, Easing, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { c, MAX_W } from './tokens';

const native = Platform.OS !== 'web';

/** 아래에서 올라오는 시트. 바깥을 누르면 닫힌다 */
export function Sheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (open) {
      v.setValue(0);
      Animated.timing(v, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: native }).start();
    }
  }, [open, v]);
  return (
    <Modal visible={open} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Animated.View style={[StyleSheet.absoluteFill, s.dim, { opacity: v }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="닫기" />
      </Animated.View>
      {/* 폰 앱에서는 키보드가 시트를 덮는다(기록의 한 줄 메모): 키보드 높이만큼 시트를 올린다. 웹은 브라우저가 알아서 */}
      <KeyboardAvoidingView style={s.bottom} behavior={native ? 'padding' : undefined} pointerEvents="box-none">
        <Animated.View
          accessibilityViewIsModal
          style={[
            s.card,
            { paddingBottom: Math.max(insets.bottom, 16) + 8 },
            { transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [320, 0] }) }] },
          ]}
        >
          <View style={s.grip} />
          {children}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  dim: { backgroundColor: 'rgba(15, 20, 15, 0.42)' },
  bottom: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  card: {
    width: '100%',
    maxWidth: MAX_W,
    backgroundColor: c.white,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 24,
    paddingTop: 10,
  },
  grip: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: c.line, marginBottom: 18 },
});
