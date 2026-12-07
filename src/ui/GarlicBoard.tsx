import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, LayoutChangeEvent, Platform, StyleSheet, View } from 'react-native';
import { isGold, WALL } from '../core/garlic';
import { Garlic } from './Garlic';
import { c } from './tokens';

const GAP = 6;
const native = Platform.OS !== 'web';

type CellKind = 'kept' | 'gold' | 'empty' | 'emptyGold' | 'today';

const Cell = memo(function Cell({ kind, size, delay }: { kind: CellKind; size: number; delay: number | null }) {
  const v = useRef(new Animated.Value(delay === null ? 1 : 0)).current;
  useEffect(() => {
    if (delay === null) return;
    Animated.sequence([
      Animated.delay(delay),
      Animated.spring(v, { toValue: 1, friction: 5, tension: 140, useNativeDriver: native }),
    ]).start();
  }, [delay, v]);
  const bg =
    kind === 'kept' ? c.brand : kind === 'gold' ? c.gold : kind === 'emptyGold' ? c.goldSoft : kind === 'today' ? c.white : c.fill;
  const glyph = Math.round(size * 0.62);
  return (
    <Animated.View
      style={[
        { width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' },
        kind === 'today' && { borderWidth: 1.5, borderColor: c.brand, borderStyle: 'dashed' },
        delay !== null && { transform: [{ scale: v }], opacity: v },
      ]}
    >
      {(kind === 'kept' || kind === 'gold') && <Garlic size={glyph} tone="solid" color={c.white} line={bg} />}
      {kind === 'emptyGold' && <Garlic size={glyph} tone="solid" color="#F6DFA6" line={c.goldSoft} />}
    </Animated.View>
  );
});

/**
 * 마늘 100칸. filled 칸까지 채우고, today 면 다음 칸을 점선으로 비워 둔다.
 * arriveFrom 보다 큰 칸은 차례로 톡톡 들어온다 (새로 모은 마늘).
 */
export function GarlicBoard({
  filled,
  today,
  arriveFrom,
  onArrived,
}: {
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
      const gold = isGold(i);
      let kind: CellKind;
      if (i <= filled) kind = gold ? 'gold' : 'kept';
      else if (i === filled + 1 && today) kind = 'today';
      else kind = gold ? 'emptyGold' : 'empty';
      const delay = i > start && i <= filled ? 250 + (i - start - 1) * 70 : null;
      out.push({ kind, delay });
    }
    return out;
  }, [filled, today]);

  return (
    <View onLayout={onLayout} style={s.grid} accessibilityLabel={`마늘 ${filled}알, 100칸 중`}>
      {size > 0 &&
        cells.map((cell, i) => <Cell key={`${i}-${cell.kind}`} kind={cell.kind} size={size} delay={cell.delay} />)}
    </View>
  );
}

const s = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP, minHeight: 10 },
});

