import { Pressable, StyleSheet, View } from 'react-native';
import type { HabitKind } from '../../core/habits';
import type { Buddy } from '../../ui/buddy';
import { Face } from '../../ui/Face';
import { Icon } from '../../ui/Icon';
import { IconTile } from '../../ui/Row';
import { T } from '../../ui/T';
import { c, r } from '../../ui/tokens';

/** 습관 고르기 칸 (두 줄 격자). 고르면 같이 할 우파 얼굴이 나타난다 */
export function HabitTile({
  kind,
  name,
  hint,
  on,
  buddy,
  locked,
  onPress,
}: {
  kind: HabitKind;
  name: string;
  hint: string;
  on: boolean;
  /** 고른 칸에 붙은 친구 */
  buddy?: Buddy;
  /** 이미 하고 있는 습관 */
  locked?: boolean;
  onPress: () => void;
}) {
  const b = on ? buddy : undefined;
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on, disabled: locked }}
      accessibilityLabel={b ? `${name}, ${b.name}와 함께` : `${name}, ${hint}`}
      disabled={locked}
      onPress={onPress}
      style={({ pressed }) => [
        s.tile,
        b && { borderColor: b.body, backgroundColor: b.tint },
        locked && { opacity: 0.45 },
        pressed && !on && { backgroundColor: c.fill },
      ]}
    >
      {b ? (
        <Face buddy={b} size={40} />
      ) : (
        <IconTile bg={c.fill} size={40}>
          <Icon name={kind} size={22} color={c.ink} />
        </IconTile>
      )}
      <T v="bodyStrong" style={{ marginTop: 12 }}>
        {name}
      </T>
      <T v="caption" color={b ? b.ink : c.ink3} numberOfLines={1}>
        {locked ? '이미 하고 있어요' : b ? `${b.name}와 함께` : hint}
      </T>
      {on ? (
        <View style={[s.check, { backgroundColor: b ? b.ink : c.ink }]}>
          <Icon name="check" size={14} color={c.white} stroke={2.8} />
        </View>
      ) : null}
    </Pressable>
  );
}

const s = StyleSheet.create({
  tile: {
    flexBasis: '47%',
    flexGrow: 1,
    borderRadius: r.lg,
    borderWidth: 1.5,
    borderColor: c.line,
    backgroundColor: c.bg,
    padding: 16,
    minHeight: 120,
  },
  check: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
