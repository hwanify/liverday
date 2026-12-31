import { useEffect, useRef } from 'react';
import { Animated, Image, Platform, View } from 'react-native';
import type { BuddyId } from '../core/buddy';
import type { TankGift, TankId, WearSpot } from '../core/tank';
import type { Buddy } from './buddy';
import { BOX, Sparkles, TankItemArt } from './Tank';

const native = Platform.OS !== 'web';

/**
 * 루파가 직접 쓰는 선물 (v11). 루파 그림(600×600)에서 직접 잰 값(그림 한 변 비율).
 * head: 머리 꼭대기 가운데와 머리 폭 · eyes: 두 눈 가운데와 눈 사이 거리 · neck: 목 가운데 · lean: 머리가 기운 각도(도)
 * 재는 법: 눈은 짙은 점 두 개의 가운데, 머리는 몸 색이 이어지는 가장 넓은 줄. 눈대중으로 고치지 말 것 (2% 만 어긋나도 삐뚤어 보인다)
 */
const ANCHOR: Record<BuddyId, { head: [number, number, number]; eyes: [number, number, number]; neck: [number, number]; lean: number }> = {
  pink: { head: [0.504, 0.102, 0.575], eyes: [0.52, 0.359, 0.277], neck: [0.5, 0.565], lean: -3 },
  lavender: { head: [0.498, 0.202, 0.615], eyes: [0.497, 0.436, 0.263], neck: [0.497, 0.615], lean: 0 },
  gold: { head: [0.498, 0.053, 0.488], eyes: [0.498, 0.252, 0.246], neck: [0.498, 0.43], lean: 0 },
  mint: { head: [0.5, 0.118, 0.62], eyes: [0.499, 0.439, 0.301], neck: [0.5, 0.625], lean: 0 },
};

/** 그릴 폭(루파 그림 한 변 비율)과 (0,0) 을 놓을 곳. 멋으로 기울이지 않는다: 머리가 기운 만큼만 따라 기운다 */
function fit(id: TankId, spot: WearSpot, a: (typeof ANCHOR)[BuddyId]): { w: number; x: number; y: number } {
  const [hx, hy, hw] = a.head;
  const [ex, ey, ed] = a.eyes;
  const [nx, ny] = a.neck;
  if (spot === 'head') {
    if (id === 'crown') return { w: hw * 0.56, x: hx, y: hy + hw * 0.1 };
    // 머리보다 조금 좁게 눌러써서 챙 끝이 머리에 닿게
    if (id === 'pirate') return { w: hw * 0.82, x: hx, y: hy + hw * 0.12 };
    return { w: hw * 0.95, x: hx, y: hy + hw * 0.085 };
  }
  // 안경알 가운데가 눈에 오게. 눈 사이가 넓어도 머리 밖으로 나가지 않게
  if (spot === 'eyes') return { w: Math.min(ed / (id === 'shades' ? 0.555 : 0.515), hw * 0.9), x: ex, y: ey };
  return { w: id === 'bowtie' ? 0.17 : 0.3, x: nx, y: ny - (id === 'bowtie' ? 0.005 : 0.03) };
}

/** 새로 쓴 것: 위에서 톡 내려와 앉는다 */
function Drop({ fresh, delay, children }: { fresh: boolean; delay: number; children: React.ReactNode }) {
  // 처음 나타날 때 새것이었으면 끝까지 내려앉는다. 도중에 fresh 가 바뀌어도(다른 선물을 또 열어도) 멈추지 않는다
  const first = useRef({ fresh, delay }).current;
  const v = useRef(new Animated.Value(first.fresh ? 0 : 1)).current;
  useEffect(() => {
    if (!first.fresh) return;
    const t = setTimeout(() => Animated.spring(v, { toValue: 1, friction: 5, tension: 110, useNativeDriver: native }).start(), first.delay);
    return () => clearTimeout(t);
  }, [first, v]);
  return (
    <Animated.View
      style={{
        opacity: v.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 1] }),
        transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-40, 0] }) }, { scale: v.interpolate({ inputRange: [0, 1], outputRange: [1.4, 1] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}

/**
 * 선물을 쓴 루파. size 는 루파 그림 한 변. wear 에는 kind 가 wear 인 선물만.
 * fresh 보다 뒤에 생긴 건 delay 뒤에 위에서 내려와 앉는다.
 */
export function WornBuddy({
  buddy,
  size,
  wear,
  from,
  delay = 1200,
  dark = false,
}: {
  buddy: Buddy;
  size: number;
  wear: TankGift[];
  from?: number;
  delay?: number;
  dark?: boolean;
}) {
  const a = ANCHOR[buddy.id];
  // 목 → 눈 → 머리 순서로 (모자가 맨 위)
  const order: WearSpot[] = ['neck', 'eyes', 'head'];
  const items = wear.filter((g) => g.wear).sort((p, q) => order.indexOf(p.wear!) - order.indexOf(q.wear!));
  return (
    <View style={{ width: size, height: size }}>
      <Image source={buddy.hello} style={{ width: size, height: size }} resizeMode="contain" accessibilityIgnoresInvertColors />
      {items.map((g) => {
        const f = fit(g.id, g.wear!, a);
        const [x0, y0, bw, bh] = BOX[g.id];
        const s = (f.w * size) / bw;
        const w = bw * s;
        const h = bh * s;
        return (
          <View
            key={g.id}
            pointerEvents="none"
            // (0,0) 자리를 축으로 돌려서, 기울어도 닿는 자리는 그대로
            style={{
              position: 'absolute',
              left: f.x * size + x0 * s,
              top: f.y * size + y0 * s,
              width: w,
              height: h,
              transformOrigin: `${-x0 * s}px ${-y0 * s}px`,
              transform: [{ rotate: `${a.lean}deg` }],
            }}
          >
            <Drop fresh={from !== undefined && g.day > from} delay={delay}>
              {g.rarity === 'epic' ? <Sparkles w={w} h={h} k={size / 200} /> : null}
              <TankItemArt id={g.id} buddy={buddy} k={s} dark={dark} />
            </Drop>
          </View>
        );
      })}
    </View>
  );
}
