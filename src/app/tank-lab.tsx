import { Redirect, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { BUDDY_IDS, BuddyId, isBuddyId } from '../core/buddy';
import { GUESTS } from '../core/guest';
import { Rarity, RARITY, TankGift, TankId, thingOf, THINGS } from '../core/tank';
import { BUDDY } from '../ui/buddy';
import { GuestArt } from '../ui/Guest';
import { Phase, Pond } from '../ui/Pond';
import { T } from '../ui/T';
import { BOX, Glow, TankGlyph, TankItemArt, TankLayer } from '../ui/Tank';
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
  if (q.view === 'wear') return <WearLab />;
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

function GuestLab() {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', width: 1120, gap: 8, padding: 8, backgroundColor: '#FFFFFF' }}>
      {GUESTS.map((g, i) => {
        const dark = i % 5 === 4;
        return (
          <View key={g.id} style={{ width: 215, alignItems: 'center', borderRadius: 20, padding: 10, backgroundColor: dark ? '#2E3266' : BUDDY[BUDDY_IDS[i % 4]].tint }}>
            <GuestArt id={g.id} size={190} dark={dark} />
            <T v="captionStrong" color={dark ? '#FFFFFF' : undefined}>
              {g.name}
            </T>
          </View>
        );
      })}
    </View>
  );
}

const COMBOS: TankId[][] = [['crown', 'shades', 'necklace'], ['flowers', 'glasses', 'bowtie'], ['pirate'], ['crown']];
const asGift = (id: TankId, day = 1): TankGift => ({ ...thingOf(id), day, slot: -1 });

function WearLab() {
  return (
    <ScrollView horizontal contentContainerStyle={{ padding: 16, backgroundColor: '#FFFFFF' }}>
      <View style={{ gap: 12 }}>
        {BUDDY_IDS.map((id) => (
          <View key={id} style={{ flexDirection: 'row', gap: 12 }}>
            {COMBOS.map((combo) => (
              <Pond
                key={combo.join()}
                buddy={BUDDY[id]}
                width={240}
                height={200}
                radius={20}
                art={(F) => <WornBuddy buddy={BUDDY[id]} size={F} wear={combo.map((c) => asGift(c))} />}
              />
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const TONE: Record<Rarity, { bg: string; ink: string }> = {
  common: { bg: '#F3F3F6', ink: '#6B6B78' },
  rare: { bg: '#FFE8EC', ink: '#C2415A' },
  epic: { bg: '#FFF0C9', ink: '#B57814' },
};

function Catalog() {
  const b = BUDDY.mint;
  return (
    <ScrollView contentContainerStyle={{ padding: 20, backgroundColor: '#FFFFFF', gap: 22, width: 420 }}>
      <View>
        <T v="title2">깜짝 선물 25가지</T>
        <T v="callout" color="#6B6B78" style={{ marginTop: 4 }}>
          선물 날마다 하나씩 뽑아요. 100일째는 늘 아주 희귀.
        </T>
      </View>
      {(['common', 'rare', 'epic'] as Rarity[]).map((r) => (
        <View key={r} style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={[st.pill, { backgroundColor: TONE[r].bg }]}>
              <T v="captionStrong" color={TONE[r].ink}>
                {RARITY[r].name}
              </T>
            </View>
            <T v="caption" color="#8A8A96">
              {RARITY[r].weight}%
            </T>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {THINGS.filter((t) => t.rarity === r).map((t) => (
              <View key={t.id} style={[st.card, { backgroundColor: TONE[r].bg }]}>
                <View style={{ height: r === 'epic' ? 86 : 64, justifyContent: 'flex-end', alignItems: 'center' }}>
                  {(() => {
                    const [, , w0, h0] = BOX[t.id];
                    const sc = Math.min((r === 'epic' ? 96 : 84) / w0, (r === 'epic' ? 80 : 58) / h0, t.id === 'fish' ? 2.4 : r === 'epic' ? 2.2 : 1.6);
                    return (
                      <View style={{ width: w0 * sc, height: h0 * sc }}>
                        {r === 'epic' ? (
                          <Glow w={w0 * sc} h={h0 * sc} k={0.85}>
                            <TankItemArt id={t.id} buddy={b} k={sc} />
                          </Glow>
                        ) : (
                          <TankItemArt id={t.id} buddy={b} k={sc} />
                        )}
                      </View>
                    );
                  })()}
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 }}>
                  <TankGlyph id={t.id} size={14} color={TONE[r].ink} cut={TONE[r].bg} />
                  <T v="captionStrong">{t.name}</T>
                </View>
              </View>
            ))}
          </View>
        </View>
      ))}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={[st.box, { borderColor: b.deep }]}>
          <TankGlyph id="gift" size={22} color={b.deep} cut="#FFFFFF" />
        </View>
        <T v="callout" color="#6B6B78">
          받기 전엔 선물 상자로만 보여요
        </T>
      </View>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  pill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 99 },
  card: { width: 117, overflow: 'hidden', borderRadius: 18, paddingVertical: 12, alignItems: 'center' },
  box: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
});
