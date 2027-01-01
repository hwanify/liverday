import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GUEST_RARITY, guestLine, GuestId, Met } from '../../core/guest';
import { Btn } from '../../ui/Button';
import { GuestArt } from '../../ui/Guest';
import { Sheet } from '../../ui/Sheet';
import { T } from '../../ui/T';
import { Sparkles } from '../../ui/Tank';
import { c, MAX_W } from '../../ui/tokens';

const COLS = 5;

/**
 * 손님 책: 위에는 고른 손님(오늘 온 손님부터), 아래에는 지금까지 만난 손님들.
 * 아직 안 온 손님은 몇 명인지도 누구인지도 안 보여 준다.
 */
export function GuestSheet({ open, met, today, onClose }: { open: boolean; met: Met[]; today: GuestId | null; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose}>
      {met.length ? <Body key={`${met.length}-${today}`} met={met} today={today} onClose={onClose} /> : null}
    </Sheet>
  );
}

function Body({ met, today, onClose }: { met: Met[]; today: GuestId | null; onClose: () => void }) {
  const { width, height } = useWindowDimensions();
  const latest = met.reduce((a, x) => (x.last > a.last ? x : a));
  const [pick, setPick] = useState<GuestId>(today ?? latest.guest.id);
  const m = met.find((x) => x.guest.id === pick) ?? latest;
  const g = m.guest;
  const epic = g.rarity === 'epic';
  const cell = Math.floor((Math.min(width, MAX_W) - 48) / COLS);
  const small = height < 700;
  const art = small ? 124 : 164;
  const often = m.times > 1 ? `${m.times}번째 만남이에요.` : '처음 만났어요.';
  return (
    <View>
      <View style={{ alignItems: 'center', height: art * 0.8 }}>
        <GuestArt id={g.id} size={art} />
        {epic ? (
          <View style={{ position: 'absolute', width: art * 1.3, height: art * 0.8 }}>
            <Sparkles w={art * 1.3} h={art * 0.8} k={0.9} />
          </View>
        ) : null}
      </View>
      <View style={{ alignItems: 'center', marginTop: 12, minHeight: 96 }}>
        <T v="title1" align="center">
          {g.name}
        </T>
        <T v="body" color={c.ink2} align="center" style={{ marginTop: 4 }}>
          {guestLine(g, m.times)}
        </T>
        <T v="callout" color={epic ? '#A2690C' : c.ink3} align="center" style={{ marginTop: 4 }}>
          {GUEST_RARITY[g.rarity] ? `${GUEST_RARITY[g.rarity]}이에요. ` : ''}
          {often}
        </T>
      </View>

      {met.length > 1 ? (
        <ScrollView style={{ maxHeight: small ? cell * 1.75 : cell * 3, marginTop: 14 }} contentContainerStyle={s.grid} showsVerticalScrollIndicator={false} alwaysBounceVertical={false}>
          {[...met]
            .sort((x, y) => y.last - x.last)
            .map((x) => {
              const on = x.guest.id === g.id;
              return (
                <Pressable
                  key={x.guest.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`${x.guest.name}, ${x.times}번 만남`}
                  onPress={() => setPick(x.guest.id)}
                  style={{ width: cell, height: cell * 0.96, alignItems: 'center', justifyContent: 'center' }}
                >
                  <GuestArt id={x.guest.id} size={Math.round(cell * 0.74)} />
                  <View style={[s.on, on && { backgroundColor: c.ink }]} />
                </Pressable>
              );
            })}
        </ScrollView>
      ) : null}
      <Btn title="닫기" kind="secondary" onPress={onClose} style={{ marginTop: 16 }} />
    </View>
  );
}

const s = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  on: { width: 18, height: 3, borderRadius: 2, marginTop: 3 },
});
