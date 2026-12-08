import { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon } from './Icon';
import { T } from './T';
import { c } from './tokens';

/** 목록 한 줄: 왼쪽 그림 · 제목/설명 · 오른쪽 값 · 꺾쇠 */
export function Row({
  left,
  title,
  sub,
  right,
  onPress,
  chevron = !!onPress,
  danger,
}: {
  left?: ReactNode;
  title: string;
  sub?: string;
  right?: ReactNode;
  onPress?: () => void;
  chevron?: boolean;
  danger?: boolean;
}) {
  const body = (
    <View style={s.row}>
      {left ? <View style={s.left}>{left}</View> : null}
      <View style={{ flex: 1 }}>
        <T v="bodyStrong" color={danger ? c.warmInk : c.ink}>
          {title}
        </T>
        {sub ? (
          <T v="caption" color={c.ink3} style={{ marginTop: 1 }}>
            {sub}
          </T>
        ) : null}
      </View>
      {typeof right === 'string' ? (
        <T v="callout" color={c.ink3}>
          {right}
        </T>
      ) : (
        right
      )}
      {chevron ? <Icon name="chevronRight" size={18} color={c.mute} /> : null}
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={sub ? `${title}, ${sub}` : title} onPress={onPress} style={({ pressed }) => [pressed && { backgroundColor: 'rgba(24, 24, 27, 0.05)' }]}>
      {body}
    </Pressable>
  );
}

/** 아이콘을 담는 둥근 사각 */
export function IconTile({ children, bg = c.fill, size = 40 }: { children: ReactNode; bg?: string; size?: number }) {
  return <View style={{ width: size, height: size, borderRadius: size * 0.32, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>{children}</View>;
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, paddingHorizontal: 20, minHeight: 64 },
  left: { alignItems: 'center', justifyContent: 'center' },
});
