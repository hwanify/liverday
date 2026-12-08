import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import type { Habit } from '../core/model';
import { buddyOf } from './buddy';
import { Face } from './Face';
import { Icon } from './Icon';
import { T } from './T';
import { c, r } from './tokens';

/** 습관 고르기 칩: 우파 얼굴 + 이름. 고른 칩은 그 친구 색 */
export function HabitChips({
  habits,
  activeId,
  onPick,
  add = false,
  padding = 16,
}: {
  habits: Habit[];
  activeId: string;
  onPick: (id: string) => void;
  /** 끝에 '추가' 칩 */
  add?: boolean;
  padding?: number;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[s.row, { paddingHorizontal: padding }]}>
      {habits.map((h) => {
        const on = h.id === activeId;
        const b = buddyOf(h);
        return (
          <Pressable
            key={h.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={h.name}
            onPress={() => onPick(h.id)}
            style={[s.chip, on ? { backgroundColor: b.tint, borderColor: b.body } : null]}
          >
            <Face buddy={b} size={26} />
            <T v="calloutStrong" color={on ? b.ink : c.ink2}>
              {h.name}
            </T>
          </Pressable>
        );
      })}
      {add ? (
        <Pressable accessibilityRole="button" accessibilityLabel="습관 추가" onPress={() => router.push('/habits/add')} style={[s.chip, s.add]}>
          <Icon name="plus" size={16} color={c.ink2} stroke={2} />
          <T v="calloutStrong" color={c.ink2}>
            추가
          </T>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  row: { gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    height: 40,
    paddingLeft: 6,
    paddingRight: 14,
    borderRadius: r.pill,
    backgroundColor: c.fill,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  add: { paddingLeft: 12, backgroundColor: c.bg, borderColor: c.line },
});
