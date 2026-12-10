import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, LayoutChangeEvent, StyleSheet, View } from 'react-native';
import { GOLD } from '../core/garlic';
import { giftsOf, nextGift } from '../core/tank';
import type { Buddy } from './buddy';
import { T } from './T';
import Svg, { Path } from 'react-native-svg';
import { starPath, TankGlyph } from './Tank';
import { c, r } from './tokens';

const PAD = 22; // 양 끝 정거장 반지름
const ST = 44;
const GOLDEN = '#EBAA3A';

/** 0~100일을 길 위 x 로: 선물 사이 간격은 같게, 그 사이는 날 수만큼 */
function xOf(day: number, w: number) {
  const gap = (w - PAD * 2) / (GOLD.length - 1);
  if (day <= GOLD[0]) return PAD;
  for (let i = 1; i < GOLD.length; i++) {
    const a = GOLD[i - 1];
    const b = GOLD[i];
    if (day <= b) return PAD + (i - 1) * gap + ((day - a) / (b - a)) * gap;
  }
  return w - PAD;
}

/**
 * 100일 선물 길. 정거장 7개 = 선물 날. 받은 선물만 그림이 보이고, 아직 안 받은 건 선물 상자(무엇인지 비밀).
 * 선은 이번 판에 찬 칸(filled)만큼. arriveFrom 보다 늘어난 만큼 선이 자란 뒤 onArrived.
 */
export function GiftRoad({
  buddy,
  seed,
  kept,
  filled,
  pending,
  arriveFrom,
  onArrived,
}: {
  buddy: Buddy;
  seed: string;
  /** 참은 날 합계 (받은 선물) */
  kept: number;
  /** 이번 판에 찬 칸 (선 길이) */
  filled: number;
  /** 오늘 아직 안 눌렀는지 */
  pending: boolean;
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

  const gifts = giftsOf(seed);
  const next = nextGift(kept);
  const got = gifts.filter((g) => g.day <= kept).length;

  return (
    <View>
      <View onLayout={onLayout} style={{ height: 82 }} accessibilityLabel={`선물 ${got}개 받음, 100일 중 ${filled}일 채움`}>
        {w > 0 && (
          <>
            <View style={[s.track, { left: PAD, width: w - PAD * 2 }]} />
            <Animated.View style={[s.track, { left: PAD, width: Animated.subtract(x, PAD), backgroundColor: buddy.deep }]} />
            {gifts.map((g) => {
              const open = g.day <= kept;
              const isNext = next?.day === g.day;
              const epic = open && g.rarity === 'epic';
              return (
                <View key={g.day} style={[s.stop, { left: xOf(g.day, w) - ST / 2 }]}>
                  <View
                    style={[
                      s.station,
                      open
                        ? { backgroundColor: epic ? '#FFF3D6' : buddy.tint, borderColor: epic ? GOLDEN : buddy.deep }
                        : isNext
                          ? { backgroundColor: c.white, borderColor: buddy.deep, borderStyle: 'dashed' }
                          : { backgroundColor: c.white, borderColor: c.line },
                    ]}
                  >
                    {open ? (
                      <TankGlyph id={g.id} size={22} color={epic ? '#C8861E' : buddy.ink} cut={epic ? '#FFF3D6' : buddy.tint} />
                    ) : (
                      <TankGlyph id="gift" size={20} color={isNext ? buddy.deep : '#CFCFD8'} cut={c.white} />
                    )}
                  </View>
                  {epic ? (
                    <Svg width={14} height={14} viewBox="-10 -10 20 20" style={{ position: 'absolute', right: -1, top: -4 }}>
                      <Path d={starPath(0, 0, 10, 3, 4)} fill="#F2B12E" />
                    </Svg>
                  ) : null}
                  <T v="captionStrong" color={epic ? '#B57814' : open || isNext ? buddy.ink : c.ink3} style={{ marginTop: 6 }}>
                    {g.day}
                  </T>
                </View>
              );
            })}
          </>
        )}
      </View>
      <View style={s.note}>
        <TankGlyph id="gift" size={18} color={buddy.ink} cut={c.fill} />
        <T v="calloutStrong">{!next ? '선물을 다 받았어요' : pending && next.left === 1 ? '오늘 참으면 깜짝 선물!' : `${next.left}일 뒤 깜짝 선물`}</T>
        <T v="callout" color={c.ink3} style={{ marginLeft: 'auto', fontVariant: ['tabular-nums'] }}>
          선물 {got}/{GOLD.length}
        </T>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  track: { position: 'absolute', top: 28, height: 4, borderRadius: 2, backgroundColor: '#E6E6EC' },
  stop: { position: 'absolute', top: 8, width: ST, alignItems: 'center' },
  station: { width: ST, height: ST, borderRadius: ST / 2, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  note: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: r.lg, paddingHorizontal: 14, paddingVertical: 12, marginTop: 4, backgroundColor: c.fill },
});
