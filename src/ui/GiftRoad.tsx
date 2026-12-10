import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, LayoutChangeEvent, StyleSheet, View } from 'react-native';
import { WALL } from '../core/garlic';
import { TANK } from '../core/tank';
import type { Buddy } from './buddy';
import { Face } from './Face';
import { T } from './T';
import { TankGlyph } from './Tank';
import { c, r } from './tokens';

const PAD = 22; // 양 끝 정거장 반지름
const ST = 44;

/** 0~100일을 길 위 x 로: 선물 사이 간격은 같게, 그 사이는 날 수만큼 */
function xOf(day: number, w: number) {
  const gap = (w - PAD * 2) / (TANK.length - 1);
  if (day <= TANK[0].day) return PAD;
  for (let i = 1; i < TANK.length; i++) {
    const a = TANK[i - 1].day;
    const b = TANK[i].day;
    if (day <= b) return PAD + (i - 1) * gap + ((day - a) / (b - a)) * gap;
  }
  return w - PAD;
}

/**
 * 100일 길(시안 A). 수조 선물 7개가 정거장, 우파가 지금 자리에 선다.
 * arriveFrom 보다 앞으로 나간 만큼 우파가 걸어간 뒤 onArrived.
 */
export function GiftRoad({
  buddy,
  filled,
  arriveFrom,
  onArrived,
}: {
  buddy: Buddy;
  filled: number;
  arriveFrom: number;
  onArrived?: () => void;
}) {
  const [w, setW] = useState(0);
  const onLayout = (e: LayoutChangeEvent) => setW(Math.round(e.nativeEvent.layout.width));
  const from = useRef(Math.max(0, Math.min(arriveFrom, filled)));
  const x = useRef(new Animated.Value(0)).current;
  const ready = useRef(false);

  useEffect(() => {
    if (!w) return;
    const to = xOf(filled, w);
    if (!ready.current) {
      ready.current = true;
      x.setValue(xOf(from.current, w));
    }
    if (from.current === filled) {
      x.setValue(to);
      return;
    }
    from.current = filled;
    Animated.timing(x, { toValue: to, duration: 900, delay: 250, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(() => onArrived?.());
  }, [w, filled, x, onArrived]);

  const next = TANK.find((t) => t.day > filled);

  return (
    <View>
      <View onLayout={onLayout} style={{ height: 112 }} accessibilityLabel={`100일 중 ${filled}일 채움`}>
        {w > 0 && (
          <>
            <View style={[s.track, { left: PAD, width: w - PAD * 2 }]} />
            <Animated.View style={[s.track, { left: PAD, width: Animated.subtract(x, PAD), backgroundColor: buddy.deep }]} />
            {TANK.map((t) => {
              const got = t.day <= filled;
              return (
                <View key={t.id} style={[s.stop, { left: xOf(t.day, w) - ST / 2 }]}>
                  <View style={[s.station, got ? { backgroundColor: buddy.tint, borderColor: buddy.deep } : { backgroundColor: c.white, borderColor: c.line }]}>
                    <View style={{ opacity: got ? 1 : 0.4 }}>
                      <TankGlyph id={t.id} size={22} color={got ? buddy.ink : c.ink3} cut={got ? buddy.tint : c.white} />
                    </View>
                  </View>
                  <T v="captionStrong" color={got ? buddy.ink : c.ink3} style={{ marginTop: 6 }}>
                    {t.day}
                  </T>
                </View>
              );
            })}
            <Animated.View style={[s.me, { transform: [{ translateX: Animated.subtract(x, 18) }] }]}>
              <Face buddy={buddy} size={36} ring={c.white} />
            </Animated.View>
          </>
        )}
      </View>
      <View style={s.note}>
        {next ? (
          <>
            <TankGlyph id={next.id} size={18} color={buddy.ink} cut={c.fill} />
            <T v="calloutStrong">
              {next.day - filled}일 뒤 {next.name}
            </T>
          </>
        ) : (
          <T v="calloutStrong">100일을 다 채웠어요</T>
        )}
        <T v="callout" color={c.ink3} style={{ marginLeft: 'auto', fontVariant: ['tabular-nums'] }}>
          {filled} / {WALL}일
        </T>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  track: { position: 'absolute', top: 58, height: 4, borderRadius: 2, backgroundColor: '#E6E6EC' },
  stop: { position: 'absolute', top: 38, width: ST, alignItems: 'center' },
  station: { width: ST, height: ST, borderRadius: ST / 2, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  me: { position: 'absolute', left: 0, top: 0 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: r.lg, paddingHorizontal: 14, paddingVertical: 12, marginTop: 4, backgroundColor: c.fill },
});
