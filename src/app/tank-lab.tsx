import { Redirect, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { BUDDY_IDS, BuddyId, isBuddyId } from '../core/buddy';
import { BUDDY } from '../ui/buddy';
import { GrowBuddy } from '../ui/GrowBuddy';
import { Phase, Pond } from '../ui/Pond';
import { T } from '../ui/T';
import { TankGlyph, TankLayer } from '../ui/Tank';
import { TANK } from '../core/tank';

/** 개발용: 날짜별 수조 (배포 빌드에서는 홈으로). ?b=pink&days=0,1,3&night=1&w=300 */
export default function TankLab() {
  const q = useLocalSearchParams<{ b?: string; days?: string; night?: string; w?: string; pop?: string }>();
  if (!__DEV__) return <Redirect href="/" />;
  const W = Number(q.w) || 300;
  const H = Math.round(W * 0.84);
  const ids: readonly BuddyId[] = isBuddyId(q.b) ? [q.b] : BUDDY_IDS;
  const days = q.days ? q.days.split(',').map(Number) : [0, 1, 3, 7, 14, 30, 50, 100];
  const phase: Phase = q.night ? 'night' : 'day';
  return (
    <ScrollView horizontal contentContainerStyle={{ padding: 16, backgroundColor: '#FFFFFF', gap: 12 }}>
      <View style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          {TANK.map((t) => (
            <View key={t.id} style={{ alignItems: 'center', gap: 4 }}>
              <View style={{ flexDirection: 'row', gap: 4 }}>
                <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: BUDDY.pink.deep, alignItems: 'center', justifyContent: 'center' }}>
                  <TankGlyph id={t.id} size={22} color="#FFFFFF" cut={BUDDY.pink.deep} />
                </View>
                <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: '#F3F3F6', alignItems: 'center', justifyContent: 'center' }}>
                  <TankGlyph id={t.id} size={22} color="#C9C9D3" cut="#F3F3F6" />
                </View>
              </View>
              <T v="caption">{t.name}</T>
            </View>
          ))}
        </View>
        {ids.map((b) => (
          <View key={b} style={{ flexDirection: 'row', gap: 12 }}>
            {days.map((d) => (
              <View key={d} style={{ gap: 4 }}>
                <T v="captionStrong">{d}일</T>
                <Pond
                  buddy={BUDDY[b]}
                  width={W}
                  height={H}
                  phase={phase}
                  scene={<TankLayer buddy={BUDDY[b]} width={W} height={H} phase={phase} kept={d} from={q.pop ? d - 1 : undefined} delay={300} />}
                  art={(F) => <GrowBuddy buddy={b} day={d} size={F} />}
                />
              </View>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
