import { Redirect, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { BUDDY_IDS, BuddyId, isBuddyId } from '../core/buddy';
import { GrowBuddy } from '../ui/GrowBuddy';
import { T } from '../ui/T';

const DAYS = [0, 1, 3, 7, 14, 30, 50, 75, 100];

/** 개발용: 네 친구의 성장 단계를 한 화면에 (배포 빌드에서는 홈으로) */
export default function GrowLab() {
  const q = useLocalSearchParams<{ b?: string; size?: string; days?: string }>();
  if (!__DEV__) return <Redirect href="/" />;
  const S = Number(q.size) || 150;
  const ids: readonly BuddyId[] = isBuddyId(q.b) ? [q.b] : BUDDY_IDS;
  const days = q.days ? q.days.split(',').map(Number) : DAYS;
  return (
    <ScrollView horizontal contentContainerStyle={{ padding: 16, backgroundColor: '#FFFFFF' }}>
      <View>
        <View style={{ flexDirection: 'row' }}>
          {days.map((d) => (
            <T key={d} v="title3" style={{ width: S, textAlign: 'center' }}>
              {d}일
            </T>
          ))}
        </View>
        {ids.map((b) => (
          <View key={b} style={{ flexDirection: 'row' }}>
            {days.map((d) => (
              <View key={d} style={{ width: S, height: S * 1.07, alignItems: 'center', justifyContent: 'flex-end' }}>
                <GrowBuddy buddy={b} day={d} size={S} />
              </View>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
