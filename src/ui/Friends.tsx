import { Image, View } from 'react-native';
import { Buddy, BUDDY_LIST } from './buddy';
import { Bob } from './Pond';

/** 친구 셋의 자리: 내 루파 왼쪽 물속에 떠 있다 (x: 가운데, top: 위에서, k: 크기. 수조 폭·높이의 비율) */
const SPOTS = [
  { x: 0.15, top: 0.26, k: 0.25, delay: 300 },
  { x: 0.4, top: 0.1, k: 0.21, delay: 900 },
  { x: 0.31, top: 0.5, k: 0.2, delay: 1300 },
];
/** 낮은 수조(작은 폰, 자랑 카드): 물 위쪽에 한 줄로 */
const SPOTS_LOW = [
  { x: 0.1, top: 0.14, k: 0.18, delay: 300 },
  { x: 0.26, top: 0.06, k: 0.17, delay: 900 },
  { x: 0.41, top: 0.12, k: 0.16, delay: 1300 },
];

/**
 * 100일을 채운 수조에 와 있는 친구 루파 셋 (처음 화면의 넷이 다시 모인다. 말로 알리지 않는다).
 * 수조(Pond)의 scene 맨 앞에 넣어서 물건과 내 루파 뒤에 그린다.
 */
export function Friends({ buddy, width: W, height: H }: { buddy: Buddy; width: number; height: number }) {
  const spots = H < W * 0.95 ? SPOTS_LOW : SPOTS;
  return (
    <>
      {BUDDY_LIST.filter((x) => x.id !== buddy.id).map((f, i) => {
        const sp = spots[i];
        const F = Math.round(W * sp.k);
        return (
          <View key={f.id} pointerEvents="none" style={{ position: 'absolute', left: Math.round(W * sp.x - F / 2), top: Math.round(H * sp.top) + 8, width: F, height: F }}>
            <Bob delay={sp.delay}>
              <Image source={f.hello} style={{ width: F, height: F }} resizeMode="contain" accessibilityLabel={f.name} />
            </Bob>
          </View>
        );
      })}
    </>
  );
}
