import { useEffect, useRef } from 'react';
import { Animated, Image, Platform, View } from 'react-native';
import type { BuddyId } from '../core/buddy';
import type { TankGift, TankId, WearSpot } from '../core/tank';
import type { Buddy } from './buddy';
import { BOX, Sparkles, TankItemArt } from './Tank';

const native = Platform.OS !== 'web';

/**
 * 우파가 직접 쓰는 선물 (v11). 우파 그림(600×600)마다 머리 꼭대기·두 눈·목 자리를 재 둔 값(그림 한 변 비율).
 * head: 머리 꼭대기 가운데와 머리 폭 · eyes: 두 눈 가운데와 눈 사이 거리 · neck: 목 가운데
 */
const ANCHOR: Record<BuddyId, { head: [number, number, number]; eyes: [number, number, number]; neck: [number, number] }> = {
  pink: { head: [0.49, 0.105, 0.58], eyes: [0.495, 0.365, 0.25], neck: [0.5, 0.565] },
  lavender: { head: [0.52, 0.21, 0.6], eyes: [0.515, 0.435, 0.27], neck: [0.52, 0.615] },
  gold: { head: [0.49, 0.055, 0.48], eyes: [0.48, 0.255, 0.24], neck: [0.49, 0.43] },
  mint: { head: [0.51, 0.125, 0.62], eyes: [0.52, 0.44, 0.28], neck: [0.52, 0.625] },
};

/** 그릴 폭(우파 그림 한 변 비율)과 (0,0) 을 놓을 곳, 살짝 기울기 */
function fit(id: TankId, spot: WearSpot, a: (typeof ANCHOR)[BuddyId]): { w: number; x: number; y: number; tilt: number } {
  const [hx, hy, hw] = a.head;
  const [ex, ey, ed] = a.eyes;
  const [nx, ny] = a.neck;
  if (spot === 'head') {
    if (id === 'crown') return { w: hw * 0.56, x: hx + 0.02, y: hy + 0.06, tilt: 8 };
    if (id === 'pirate') return { w: hw * 0.98, x: hx, y: hy + 0.075, tilt: -6 };
    return { w: hw * 0.95, x: hx, y: hy + 0.05, tilt: 0 };
  }
  if (spot === 'eyes') return { w: ed / (id === 'shades' ? 0.555 : 0.515), x: ex, y: ey, tilt: 0 };
  return { w: id === 'bowtie' ? 0.17 : 0.3, x: nx, y: ny - (id === 'bowtie' ? 0.005 : 0.03), tilt: 0 };
}

/** 새로 쓴 것: 위에서 톡 내려와 앉는다 */
function Drop({ fresh, delay, children }: { fresh: boolean; delay: number; children: React.ReactNode }) {
  const v = useRef(new Animated.Value(fresh ? 0 : 1)).current;
  useEffect(() => {
    if (!fresh) return;
    const t = setTimeout(() => Animated.spring(v, { toValue: 1, friction: 5, tension: 110, useNativeDriver: native }).start(), delay);
    return () => clearTimeout(t);
  }, [fresh, delay, v]);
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
 * 선물을 쓴 우파. size 는 우파 그림 한 변. wear 에는 kind 가 wear 인 선물만.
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
            style={{ position: 'absolute', left: f.x * size + x0 * s, top: f.y * size + y0 * s, width: w, height: h, transform: [{ rotate: `${f.tilt}deg` }] }}
          >
            <Drop fresh={from !== undefined && g.day > from} delay={delay}>
              {g.rarity === 'epic' ? <Sparkles w={w} h={h} k={size / 200} halo={false} /> : null}
              <TankItemArt id={g.id} buddy={buddy} k={s} dark={dark} />
            </Drop>
          </View>
        );
      })}
    </View>
  );
}
