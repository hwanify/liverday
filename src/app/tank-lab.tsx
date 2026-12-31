import { Redirect, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { BUDDY_IDS, BuddyId, isBuddyId } from '../core/buddy';
import { GUESTS } from '../core/guest';
import { TankGift, TankId, thingOf, THINGS } from '../core/tank';
import { BUDDY } from '../ui/buddy';
import { GuestArt } from '../ui/Guest';
import { Phase, Pond } from '../ui/Pond';
import { T } from '../ui/T';
import { water } from '../ui/tokens';
import { BOX, Glow, TankItemArt, TankLayer } from '../ui/Tank';
import { WornBuddy } from '../ui/Wear';

/**
 * 개발용 (배포 빌드에서는 홈으로).
 * ?view=all : 깜짝 선물 도감 · ?view=wear : 루파가 쓴 모습 · ?view=guests : 손님 도감
 * ?seeds=a,b,c&days=100&b=pink&night=1&w=300 : 습관(seed)마다 다르게 채워진 수조
 */
export default function TankLab() {
  const q = useLocalSearchParams<{ view?: string; b?: string; days?: string; night?: string; w?: string; pop?: string; seeds?: string }>();
  if (!__DEV__) return <Redirect href="/" />;
  if (q.view === 'all') return <Catalog />;
  if (q.view === 'wear') return <WearLab ids={isBuddyId(q.b) ? [q.b] : BUDDY_IDS} />;
  if (q.view === 'guests') return <GuestLab />;
  const W = Number(q.w) || 300;
  const H = Math.round(W * 0.84);
  const ids: readonly BuddyId[] = isBuddyId(q.b) ? [q.b] : BUDDY_IDS;
  const days = q.days ? q.days.split(',').map(Number) : [1, 7, 30, 100];
  const seeds = q.seeds ? q.seeds.split(',') : ['a'];
  const phase: Phase = q.night ? 'night' : 'day';
  return (
    <ScrollView horizontal contentContainerStyle={{ padding: 16, backgroundColor: '#FFFFFF', gap: 12 }}>
      <View style={{ gap: 12 }}>
        {ids.map((b, bi) =>
          seeds.map((seed) => (
            <View key={`${b}-${seed}`} style={{ flexDirection: 'row', gap: 12 }}>
              {days.map((d) => (
                <View key={d} style={{ gap: 4 }}>
                  <T v="captionStrong">
                    {d}일 · {seed}
                  </T>
                  <Pond
                    buddy={BUDDY[b]}
                    width={W}
                    height={H}
                    phase={phase}
                    scene={<TankLayer buddy={BUDDY[b]} seed={`${seed}${bi}`} width={W} height={H} phase={phase} kept={d} from={q.pop ? d - 1 : undefined} delay={300} />}
                  />
                </View>
              ))}
            </View>
          )),
        )}
      </View>
    </ScrollView>
  );
}

type Mode = 'day' | 'night' | 'paper';
const MODES: Mode[] = ['day', 'night', 'paper'];

/** 물 위에 놓고 보는 칸: 위는 물, 아래는 모래. 낮·밤·흰 종이(기록 목록)를 나란히 */
function Tile({ mode, name, floor, children }: { mode: Mode; name: string; floor?: boolean; children: React.ReactNode }) {
  const p = mode === 'night' ? water.night : water.day;
  return (
    <View style={{ width: 104 }}>
      <View style={{ height: 104, backgroundColor: mode === 'paper' ? '#FFFFFF' : p.water, justifyContent: 'flex-end', alignItems: 'center', overflow: 'hidden' }}>
        {mode === 'paper' ? null : <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 20, backgroundColor: p.sand }} />}
        <View style={{ marginBottom: floor ? 12 : 30 }}>{children}</View>
      </View>
      <T v="caption" style={{ marginTop: 2 }}>
        {name}
      </T>
    </View>
  );
}

function GuestLab() {
  return (
    <View style={{ flexDirection: 'row', gap: 16, padding: 12, backgroundColor: '#FFFFFF' }}>
      {MODES.map((mode) => (
        <View key={mode} style={{ flexDirection: 'row', flexWrap: 'wrap', width: 440, gap: 8 }}>
          {GUESTS.map((g) => (
            <Tile key={g.id} mode={mode} name={g.name}>
              <GuestArt id={g.id} size={84} dark={mode === 'night'} />
            </Tile>
          ))}
        </View>
      ))}
    </View>
  );
}

const WEARS = THINGS.filter((t) => t.kind === 'wear').map((t) => t.id);
const asGift = (id: TankId, day = 1): TankGift => ({ ...thingOf(id), day, slot: -1 });

/** 루파가 쓴 모습: 친구 네 마리 × 낮·밤 × 쓰는 선물 하나씩 */
function WearLab({ ids }: { ids: readonly BuddyId[] }) {
  return (
    <View style={{ padding: 12, backgroundColor: '#FFFFFF', gap: 8 }}>
      {ids.flatMap((id) =>
        (['day', 'night'] as Phase[]).map((phase) => (
          <View key={`${id}-${phase}`} style={{ flexDirection: 'row', gap: 8 }}>
            {WEARS.map((w) => (
              <Pond
                key={w}
                buddy={BUDDY[id]}
                width={150}
                height={150}
                wave={false}
                phase={phase}
                art={(F) => <WornBuddy buddy={BUDDY[id]} size={F} wear={[asGift(w)]} dark={phase === 'night'} />}
              />
            ))}
          </View>
        )),
      )}
    </View>
  );
}

function Catalog() {
  const b = BUDDY.mint;
  return (
    <View style={{ flexDirection: 'row', gap: 16, padding: 12, backgroundColor: '#FFFFFF' }}>
      {MODES.map((mode) => (
        <View key={mode} style={{ flexDirection: 'row', flexWrap: 'wrap', width: 440, gap: 8 }}>
          {THINGS.map((t) => {
            const [, , w0, h0] = BOX[t.id];
            const sc = Math.min(84 / w0, 60 / h0, 2.2);
            const art = <TankItemArt id={t.id} buddy={b} k={sc} dark={mode === 'night'} />;
            return (
              <Tile key={t.id} mode={mode} name={`${t.name}${t.rarity === 'epic' ? ' ★' : ''}`} floor={t.kind === 'floor'}>
                <View style={{ width: w0 * sc, height: h0 * sc }}>
                  {t.rarity === 'epic' ? (
                    <Glow w={w0 * sc} h={h0 * sc} k={0.85}>
                      {art}
                    </Glow>
                  ) : (
                    art
                  )}
                </View>
              </Tile>
            );
          })}
        </View>
      ))}
    </View>
  );
}

