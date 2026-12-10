import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, LayoutChangeEvent, Platform, StyleSheet, View } from 'react-native';
import { isGold, WALL } from '../core/garlic';
import { tankItemOf } from '../core/tank';
import type { Buddy } from './buddy';
import { TankGlyph } from './Tank';
import { c } from './tokens';

const GAP = 6;
const native = Platform.OS !== 'web';

type CellKind = 'kept' | 'pearl' | 'empty' | 'emptyPearl' | 'today' | 'todayPearl';

const Cell = memo(function Cell({ kind, size, delay, color, cell }: { kind: CellKind; size: number; delay: number | null; color: string; cell: number }) {
  const v = useRef(new Animated.Value(delay === null ? 1 : 0)).current;
  useEffect(() => {
    if (delay === null) return;
    Animated.sequence([
      Animated.delay(delay),
      Animated.spring(v, { toValue: 1, friction: 5, tension: 140, useNativeDriver: native }),
    ]).start();
  }, [delay, v]);
  const filled = kind === 'kept' || kind === 'pearl';
  const today = kind === 'today' || kind === 'todayPearl';
  const pearl = kind === 'pearl' || kind === 'emptyPearl' || kind === 'todayPearl';
  return (
    <Animated.View
      style={[
        { width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center' },
        { backgroundColor: filled ? color : today ? c.white : c.fill },
        today && { borderWidth: 1.5, borderColor: color, borderStyle: 'dashed' },
        delay !== null && { transform: [{ scale: v }], opacity: v },
      ]}
    >
      {pearl ? (
        <View style={today ? { opacity: 0.55 } : null}>
          <TankGlyph
            id={tankItemOf(cell)?.id ?? 'shell'}
            size={Math.round(size * 0.68)}
            color={filled ? c.white : today ? color : '#C4C4CE'}
            cut={filled ? color : today ? c.white : c.fill}
          />
        </View>
      ) : null}
    </Animated.View>
  );
});

/**
 * 100칸. filled 칸까지 친구 색으로 채우고, today 면 다음 칸을 점선으로 비워 둔다.
 * 수조 선물 날(1·3·7·14·30·50·100)에는 그날 생기는 수조 물건이 그려져 있다. arriveFrom 보다 큰 칸은 차례로 톡톡 들어온다.
 */
export function DayBoard({
  buddy,
  filled,
  today,
  arriveFrom,
  onArrived,
}: {
  buddy: Buddy;
  filled: number;
  today: boolean;
  arriveFrom: number;
  onArrived?: () => void;
}) {
  const [w, setW] = useState(0);
  const size = w ? Math.floor((w - GAP * 9) / 10) : 0;
  const onLayout = (e: LayoutChangeEvent) => setW(Math.round(e.nativeEvent.layout.width));

  // 처음 그릴 때의 arriveFrom 을 기억해서, 저장 뒤 값이 바뀌어도 애니메이션이 끊기지 않게
  const from = useRef(arriveFrom);
  const fresh = Math.max(0, filled - Math.max(0, Math.min(from.current, filled)));
  useEffect(() => {
    if (!onArrived || fresh === 0) return;
    const t = setTimeout(onArrived, 400 + fresh * 70);
    return () => clearTimeout(t);
  }, [fresh, onArrived]);

  const cells = useMemo(() => {
    const out: { kind: CellKind; delay: number | null }[] = [];
    const start = Math.max(0, Math.min(from.current, filled));
    for (let i = 1; i <= WALL; i++) {
      const pearl = isGold(i);
      let kind: CellKind;
      if (i <= filled) kind = pearl ? 'pearl' : 'kept';
      else if (i === filled + 1 && today) kind = pearl ? 'todayPearl' : 'today';
      else kind = pearl ? 'emptyPearl' : 'empty';
      const delay = i > start && i <= filled ? 250 + (i - start - 1) * 70 : null;
      out.push({ kind, delay });
    }
    return out;
  }, [filled, today]);

  return (
    <View onLayout={onLayout} style={s.grid} accessibilityLabel={`100칸 중 ${filled}칸 채움`}>
      {size > 0 &&
        cells.map((cell, i) => <Cell key={`${i}-${cell.kind}`} kind={cell.kind} size={size} delay={cell.delay} color={buddy.deep} cell={i + 1} />)}
    </View>
  );
}

const s = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP, minHeight: 10 },
});
