import { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon } from './Icon';
import { T } from './T';
import { c } from './tokens';

/** 고르는 줄: 이름 하나, 고르면 오른쪽에 표시. art 를 주면 체크 대신 그 그림 */
export function Pick({ title, note, on, many = false, locked, art, label, onPress }: { title: string; note?: string; on: boolean; /** 여러 개 고르기 */ many?: boolean; locked?: boolean; art?: ReactNode; label?: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole={many ? 'checkbox' : 'radio'}
      accessibilityState={{ checked: on, disabled: locked }}
      accessibilityLabel={label ?? (note ? `${title}, ${note}` : title)}
      disabled={locked}
      onPress={onPress}
      style={({ pressed }) => [s.row, pressed && { backgroundColor: c.fill }]}
    >
      <T v="title2" color={locked ? c.mute : c.ink} style={{ flex: 1 }}>
        {title}
      </T>
      {note ? (
        <T v="callout" color={c.ink3}>
          {note}
        </T>
      ) : null}
      {locked ? null : on ? (art ?? <Icon name="check" size={24} color={c.ink} stroke={2.6} />) : <View style={s.ring} />}
    </Pressable>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 60, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#DCDCE2' },
  ring: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: '#D0D0D7', marginRight: 1 },
});
