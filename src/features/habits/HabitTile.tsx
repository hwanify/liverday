import { Pressable, StyleSheet, View } from 'react-native';
import type { HabitKind } from '../../core/habits';
import { Icon } from '../../ui/Icon';
import { IconTile } from '../../ui/Row';
import { T } from '../../ui/T';
import { c, r } from '../../ui/tokens';

/** 습관 고르기 칸 (두 줄 격자) */
export function HabitTile({
  kind,
  name,
  hint,
  on,
  locked,
  onPress,
}: {
  kind: HabitKind;
  name: string;
  hint: string;
  on: boolean;
  /** 이미 하고 있는 습관 */
  locked?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on, disabled: locked }}
      accessibilityLabel={`${name}, ${hint}`}
      disabled={locked}
      onPress={onPress}
      style={({ pressed }) => [s.tile, on && s.on, locked && { opacity: 0.45 }, pressed && !on && { backgroundColor: c.fill }]}
    >
      <IconTile bg={on ? c.white : c.fill} size={40}>
        <Icon name={kind} size={22} color={on ? c.brandInk : c.ink} />
      </IconTile>
      <T v="bodyStrong" style={{ marginTop: 12 }}>
        {name}
      </T>
      <T v="caption" color={c.ink3} numberOfLines={1}>
        {locked ? '이미 하고 있어요' : hint}
      </T>
      {on ? (
        <View style={s.check}>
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
  on: { borderColor: c.brand, backgroundColor: '#F4FAF6' },
  check: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: c.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
