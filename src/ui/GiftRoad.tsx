import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, LayoutChangeEvent, Pressable, StyleSheet, View } from 'react-native';
import { GOLD } from '../core/garlic';
import { giftsOf, nextGift } from '../core/tank';
import type { Buddy } from './buddy';
import { T } from './T';
import Svg, { Path } from 'react-native-svg';
import { starPath, TankGlyph } from './Tank';
import { c } from './tokens';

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
 * 다음 정거장 아래엔 날짜 대신 'N일 뒤'. 와 있는데 안 연 선물은 색을 채우고 '열기'.
 * 받은 정거장을 누르면 그 선물을 다시 본다.
 * 선은 이번 판에 찬 칸(filled)만큼. arriveFrom 보다 늘어난 만큼 선이 자란 뒤 onArrived.
 */
export function GiftRoad({
  buddy,
  seed,
  kept,
  filled,
  pending,
  waiting = [],
  arriveFrom,
  onArrived,
  onPick,
}: {
  buddy: Buddy;
  seed: string;
  /** 참은 날 합계 (받은 선물) */
  kept: number;
  /** 이번 판에 찬 칸 (선 길이) */
  filled: number;
  /** 오늘 아직 안 눌렀는지 */
  pending: boolean;
  /** 와 있는데 아직 안 연 선물 날 */
  waiting?: number[];
  arriveFrom: number;
  onArrived?: () => void;
  /** 받은(또는 와 있는) 선물을 눌렀을 때 */
  onPick?: (day: number) => void;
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
  const got = gifts.filter((g) => g.day <= kept).length - waiting.length;

  return (
    <View>
      <View onLayout={onLayout} style={{ height: 82 }}>
        {w > 0 && (
          <>
            <View style={[s.track, { left: PAD, width: w - PAD * 2 }]} />
            <Animated.View style={[s.track, { left: PAD, width: Animated.subtract(x, PAD), backgroundColor: buddy.deep }]} />
            {gifts.map((g) => {
              const wait = waiting.includes(g.day);
              const open = g.day <= kept && !wait;
              const isNext = next?.day === g.day;
              const epic = open && g.rarity === 'epic';
              return (
                <Pressable
                  key={g.day}
                  disabled={!open && !wait}
                  onPress={() => onPick?.(g.day)}
                  hitSlop={{ top: 8, bottom: 8 }}
                  accessibilityRole={open || wait ? 'button' : 'text'}
                  accessibilityLabel={open ? `${g.day}일째 선물 ${g.name} 다시 보기` : wait ? `${g.day}일째 선물 열기` : `${g.day}일째 깜짝 선물${isNext ? `, ${next.left}일 뒤` : ''}`}
                  style={({ pressed }) => [s.stop, { left: xOf(g.day, w) - ST / 2 }, pressed && { opacity: 0.6 }]}
                >
                  <View
                    style={[
                      s.station,
                      open
                        ? { backgroundColor: epic ? '#FFF3D6' : buddy.tint, borderColor: epic ? GOLDEN : buddy.deep }
                        : wait
                          ? { backgroundColor: buddy.deep, borderColor: buddy.deep }
                        : isNext
                          ? { backgroundColor: c.white, borderColor: buddy.deep, borderStyle: 'dashed' }
                          : { backgroundColor: c.white, borderColor: c.line },
                    ]}
                  >
                    {open ? (
                      <TankGlyph id={g.id} size={22} color={epic ? '#C8861E' : buddy.ink} cut={epic ? '#FFF3D6' : buddy.tint} />
                    ) : (
                      <TankGlyph id="gift" size={20} color={wait ? c.white : isNext ? buddy.deep : '#CFCFD8'} cut={wait ? buddy.deep : c.white} />
                    )}
                  </View>
                  {epic ? (
                    <Svg width={14} height={14} viewBox="-10 -10 20 20" style={{ position: 'absolute', right: -1, top: -4 }}>
                      <Path d={starPath(0, 0, 10, 3, 4)} fill="#F2B12E" />
                    </Svg>
                  ) : null}
                  <T v="captionStrong" align="center" numberOfLines={1} color={epic ? '#B57814' : open || wait || isNext ? buddy.ink : c.ink3} style={s.label}>
                    {wait ? '열기' : isNext ? (pending && next.left === 1 ? '오늘!' : `${next.left}일 뒤`) : `${g.day}일`}
                  </T>
                </Pressable>
              );
            })}
          </>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  track: { position: 'absolute', top: 28, height: 4, borderRadius: 2, backgroundColor: '#E6E6EC' },
  stop: { position: 'absolute', top: 8, width: ST, alignItems: 'center' },
  station: { width: ST, height: ST, borderRadius: ST / 2, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  label: { width: ST + 16, marginTop: 6 },
});
