import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { Habit } from '../core/model';
import { buddyOf } from './buddy';
import { T } from './T';
import { c } from './tokens';

/** 습관 고르기: 이름만 나란히. 고른 것만 먹색 */
export function HabitTabs({
  habits,
  activeId,
  onPick,
  dots = [],
}: {
  habits: Habit[];
  activeId: string;
  onPick: (id: string) => void;
  /** 안 연 선물이 있는 습관 id (작은 점) */
  dots?: string[];
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} alwaysBounceHorizontal={false} style={{ flexGrow: 0 }} contentContainerStyle={s.row}>
      {habits.map((h) => {
        const on = h.id === activeId;
        const dot = dots.includes(h.id);
        return (
          <Pressable
            key={h.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={dot ? `${h.name}, 선물이 와 있어요` : h.name}
            onPress={() => onPick(h.id)}
            style={s.tab}
          >
            <T v="title2" color={on ? c.ink : '#8E8E96'}>
              {h.name}
            </T>
            {dot ? <View style={[s.dot, { backgroundColor: buddyOf(h).deep }]} /> : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  row: { paddingHorizontal: 14 },
  tab: { height: 44, paddingHorizontal: 10, justifyContent: 'center' },
  dot: { position: 'absolute', right: 3, top: 8, width: 7, height: 7, borderRadius: 4 },
});
