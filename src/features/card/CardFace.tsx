import { Platform, View } from 'react-native';
import type { Habit } from '../../core/model';
import { seedOf, tankAt, tankSays } from '../../core/tank';
import { buddyOf } from '../../ui/buddy';
import { Friends } from '../../ui/Friends';
import { Pond } from '../../ui/Pond';
import { T } from '../../ui/T';
import { TankLayer } from '../../ui/Tank';
import { c } from '../../ui/tokens';
import { WornBuddy } from '../../ui/Wear';

/** 그림의 세로 ÷ 가로 (4:5) */
export const CARD_RATIO = 1.25;

/**
 * 자랑 카드의 그림: 홈 맨 위와 같은 종이 (참은 날 수 + 내 수조).
 * 화면에 그린 이것을 그대로 찍어서 보낸다. 크기는 폭 360을 기준으로 모두 같이 줄고 는다 (폰의 글자 크기 설정은 따르지 않는다).
 * days: 적을 날 수 · tank: 수조에 그릴 날 수 (안 연 선물은 그리지 않는다) · friends: 100일을 채운 날의 친구들
 */
export function CardFace({ habit, days, tank, width: W, named, friends }: { habit: Habit; days: number; tank: number; width: number; named: boolean; friends: boolean }) {
  const k = W / 360;
  const H = Math.round(W * CARD_RATIO);
  const head = Math.round(156 * k);
  const tankH = H - head;
  const b = buddyOf(habit);
  const seed = seedOf(habit);
  return (
    <View
      accessible={Platform.OS !== 'web'}
      accessibilityRole="image"
      accessibilityLabel={`보낼 그림. ${named ? `${habit.name} ` : ''}참은 날 ${days}일. ${tankSays(b.name, seed, tank)}`}
      style={{ width: W, height: H, backgroundColor: c.bg, overflow: 'hidden' }}
    >
      <View style={{ height: head, paddingHorizontal: 24 * k, paddingTop: 20 * k }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <T allowFontScaling={false} v="bodyStrong" numberOfLines={1} style={{ fontSize: 16 * k, lineHeight: 24 * k, flexShrink: 1 }}>
            {named ? `${habit.name} 참은 날` : '참은 날'}
          </T>
          <T allowFontScaling={false} v="captionStrong" color={c.mute} style={{ fontSize: 13 * k, lineHeight: 24 * k, marginLeft: 12 * k }}>
            백일루파
          </T>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', marginLeft: -3 * k }}>
          <T allowFontScaling={false} v="hero" style={{ fontSize: 92 * k, lineHeight: 100 * k, letterSpacing: -4 * k }}>
            {days}
          </T>
          <T allowFontScaling={false} v="display" style={{ fontSize: 38 * k, lineHeight: 50 * k, letterSpacing: -1.2 * k, marginLeft: 5 * k, marginBottom: 7 * k }}>
            일
          </T>
        </View>
      </View>
      <Pond
        buddy={b}
        width={W}
        height={tankH}
        scene={
          <>
            {friends ? <Friends buddy={b} width={W} height={tankH} /> : null}
            <TankLayer buddy={b} seed={seed} width={W} height={tankH} kept={tank} />
          </>
        }
        art={(F) => <WornBuddy buddy={b} size={F} wear={tankAt(seed, tank).filter((t) => t.kind === 'wear')} />}
      />
    </View>
  );
}
