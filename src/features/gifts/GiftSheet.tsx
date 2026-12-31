import { useEffect, useRef } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { WALL } from '../../core/garlic';
import { RARITY, tankAt, tankItemOf } from '../../core/tank';
import { Btn } from '../../ui/Button';
import type { Buddy } from '../../ui/buddy';
import { Pond } from '../../ui/Pond';
import { Sheet } from '../../ui/Sheet';
import { T } from '../../ui/T';
import { GiftBox, Sparkles, starPath, TankLayer } from '../../ui/Tank';
import { c, r } from '../../ui/tokens';
import { WornBuddy } from '../../ui/Wear';

const native = Platform.OS !== 'web';

/** 두 번째 100일부터: 수조는 이미 다 찼으니 선물 날마다 한마디 */
const AGAIN_LINE: Record<number, string> = {
  1: '두 번째 100일의 첫날이에요. 시작이 제일 어려운 거 알죠?',
  3: '또 사흘을 참았어요. 조금씩 익숙해지고 있어요.',
  7: '일주일을 참았어요. 한 주를 통째로 해낸 거예요.',
  14: '두 주를 참았어요. 꾸준함이 보여요.',
  30: '한 달을 참았어요. 이제 습관이 되어 가요.',
  50: '절반을 넘었어요. 여기까지 온 거 진짜 대단해요.',
  100: '또 한 번 100일을 채웠어요. 정말 대단해요!',
};

/** 수조 곳곳의 반짝이 자리 (아주 희귀) */
const TWINKLE = [
  [0.06, 0.12],
  [0.3, 0.05],
  [0.55, 0.22],
  [0.82, 0.08],
  [0.9, 0.55],
];

/**
 * 선물 시트. n일째 선물을 연다.
 * look: 이미 연 선물을 다시 볼 때 (상자 없이 바로 보인다)
 * more: 이다음에 열 선물 수. 있으면 버튼이 '다음 선물 열기'
 */
export function GiftSheet({
  buddy,
  seed,
  n,
  look = false,
  more = 0,
  width,
  onClose,
  onNext,
}: {
  buddy: Buddy;
  seed: string;
  n: number | null;
  look?: boolean;
  more?: number;
  width: number;
  onClose: () => void;
  onNext?: () => void;
}) {
  return (
    <Sheet open={n !== null} onClose={onClose}>
      {n !== null ? <Body key={`${n}-${look}`} buddy={buddy} seed={seed} n={n} look={look} more={more} width={width} onClose={onClose} onNext={onNext} /> : null}
    </Sheet>
  );
}

function Body({ buddy: b, seed, n, look, more, width: W, onClose, onNext }: { buddy: Buddy; seed: string; n: number; look: boolean; more: number; width: number; onClose: () => void; onNext?: () => void }) {
  const H = Math.round(W * 0.6);
  // 두 번째 100일부터는 새 물건이 없다 (수조가 이미 다 참)
  const gift = n <= WALL ? tankItemOf(seed, n) : undefined;
  const epic = gift?.rarity === 'epic';
  const boxed = !!gift && !look;
  const from = boxed ? n - 1 : undefined;
  const reveal = useRef(new Animated.Value(boxed ? 0 : 1)).current;
  useEffect(() => {
    if (!boxed) return;
    const a = Animated.timing(reveal, { toValue: 1, duration: 350, delay: 1150, useNativeDriver: native });
    a.start();
    return () => a.stop();
  }, [boxed, reveal]);

  return (
    <View style={{ alignItems: 'center' }}>
      {/* 수조를 한 번 더 크게: 선물 상자가 들썩이다 열리고, 새 물건이 톡 */}
      <View>
        <Pond
          buddy={b}
          width={W}
          height={H}
          radius={24}
          scene={<TankLayer buddy={b} seed={seed} width={W} height={H} kept={n} from={from} delay={1100} />}
          art={(F) => <WornBuddy buddy={b} size={F} wear={tankAt(seed, n).filter((t) => t.kind === 'wear')} from={from} delay={1100} />}
        />
        {boxed ? (
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', paddingRight: W * 0.32 }]}>
            <GiftBox size={92} color={b.deep} gold={epic} />
          </View>
        ) : null}
        {epic ? (
          // 아주 희귀: 열리면 수조 테두리가 금빛으로, 수조 곳곳이 반짝
          <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: reveal }]}>
            <View style={[StyleSheet.absoluteFill, { borderRadius: 24, borderWidth: 3, borderColor: '#FFC93D' }]} />
            {TWINKLE.map(([x, y], i) => (
              <View key={i} style={{ position: 'absolute', left: x * W, top: y * H, width: 34, height: 34 }}>
                <Sparkles w={34} h={34} halo={false} k={0.8} />
              </View>
            ))}
          </Animated.View>
        ) : null}
      </View>
      {boxed ? (
        // 상자가 들썩이는 동안
        <Animated.View pointerEvents="none" style={[s.wait, { top: H + 34, opacity: reveal.interpolate({ inputRange: [0, 0.4], outputRange: [1, 0], extrapolate: 'clamp' }) }]}>
          <T v="title2" align="center">
            {n}일째 깜짝 선물
          </T>
          <T v="callout" color={c.ink2} align="center" style={{ marginTop: 6 }}>
            뭐가 들었을까요?
          </T>
        </Animated.View>
      ) : null}
      <Animated.View style={{ alignItems: 'center', opacity: reveal, transform: [{ translateY: reveal.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16 }}>
          <T v="captionStrong" color={b.ink}>
            {n}일째
          </T>
          {gift ? (
            <View style={[s.rarity, epic ? s.epic : { backgroundColor: gift.rarity === 'rare' ? b.tint : c.fill }]}>
              {epic ? (
                <Svg width={12} height={12} viewBox="-10 -10 20 20">
                  <Path d={starPath(0, 0, 10, 4, 5)} fill={c.white} />
                </Svg>
              ) : null}
              <T v="captionStrong" color={epic ? c.white : gift.rarity === 'rare' ? b.ink : c.ink2}>
                {RARITY[gift.rarity].name}
              </T>
            </View>
          ) : null}
        </View>
        <T v="title1" align="center" color={epic ? '#B57814' : undefined} style={{ marginTop: 4 }}>
          {gift ? (look ? gift.name : gift.head) : '수조가 오늘도 반짝여요'}
        </T>
        <T v="callout" color={c.ink2} align="center" style={{ marginTop: 6 }}>
          {gift?.line ?? AGAIN_LINE[((n - 1) % WALL) + 1] ?? '오늘도 하루 참았어요.'}
        </T>
      </Animated.View>
      <Animated.View style={{ marginTop: 24, alignSelf: 'stretch', opacity: reveal }}>
        {more > 0 && onNext ? (
          <Btn title={`다음 선물 열기 · ${more}개`} onPress={onNext} />
        ) : (
          <Btn title={look ? '닫기' : '고마워'} kind={look ? 'secondary' : 'primary'} onPress={onClose} />
        )}
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  wait: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  rarity: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, paddingVertical: 2, borderRadius: r.pill },
  epic: { backgroundColor: '#F2B12E', paddingHorizontal: 10 },
});
