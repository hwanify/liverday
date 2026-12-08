import { Image, View } from 'react-native';
import type { Buddy } from './buddy';

/** 우파 얼굴 동그라미 (친구 바탕색 위) */
export function Face({ buddy, size = 40, ring }: { buddy: Buddy; size?: number; ring?: string }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: buddy.tint,
        overflow: 'hidden',
        borderWidth: ring ? 2 : 0,
        borderColor: ring,
      }}
    >
      <Image source={buddy.face} style={{ width: '100%', height: '100%' }} accessibilityIgnoresInvertColors />
    </View>
  );
}
