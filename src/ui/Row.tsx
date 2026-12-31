import { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon } from './Icon';
import { T } from './T';
import { c } from './tokens';

/** 목록 한 줄: (그림) 제목 · 오른쪽 값 · 꺾쇠. 상자에 담지 않는다. sub 는 없으면 곤란할 때만 */
export function Row({ left, title, sub, right, onPress, label, chevron = true }: { left?: ReactNode; title: string; sub?: string; right?: ReactNode; onPress?: () => void; /** 화면 읽기용 이름 */ label?: string; chevron?: boolean }) {
  const body = (
    <View style={s.row}>
      {left}
      <View style={{ flex: 1 }}>
        <T v="title3">{title}</T>
        {sub ? (
          <T v="caption" color={c.ink3} style={{ marginTop: 1 }}>
            {sub}
          </T>
        ) : null}
      </View>
      {typeof right === 'string' ? (
        <T v="body" color={c.ink2}>
          {right}
        </T>
      ) : (
        right
      )}
      {onPress && chevron ? <Icon name="chevronRight" size={18} color={c.mute} /> : null}
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label ?? [title, sub, typeof right === 'string' ? right : ''].filter(Boolean).join(', ')} onPress={onPress} style={({ pressed }) => [pressed && { backgroundColor: c.fill }]}>
      {body}
    </Pressable>
  );
}

/** 묶음 사이의 가는 선 */
export function Line() {
  return <View style={s.line} />;
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 24, minHeight: 56 },
  line: { height: StyleSheet.hairlineWidth, backgroundColor: '#DCDCE2', marginHorizontal: 24, marginVertical: 10 },
});
