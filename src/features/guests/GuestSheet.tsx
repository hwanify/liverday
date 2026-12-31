import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { GUEST_RARITY, guestLine, GuestId, GUESTS, Met, REGULAR } from '../../core/guest';
import { Btn } from '../../ui/Button';
import type { Buddy } from '../../ui/buddy';
import { GuestArt } from '../../ui/Guest';
import { Sheet } from '../../ui/Sheet';
import { T } from '../../ui/T';
import { Sparkles, starPath } from '../../ui/Tank';
import { c, MAX_W, r } from '../../ui/tokens';

const COLS = 5;
const GAP = 8;

/**
 * 손님 책: 위에는 고른 손님(오늘 온 손님부터), 아래에는 지금까지 만난 손님들.
 * 아직 안 온 손님은 몇 명인지도 누구인지도 안 보여 준다.
 */
export function GuestSheet({ open, buddy, met, today, onClose }: { open: boolean; buddy: Buddy; met: Met[]; today: GuestId | null; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose}>
      {met.length ? <Body key={`${met.length}-${today}`} buddy={buddy} met={met} today={today} onClose={onClose} /> : null}
    </Sheet>
  );
}

function Body({ buddy: b, met, today, onClose }: { buddy: Buddy; met: Met[]; today: GuestId | null; onClose: () => void }) {
  const { width, height } = useWindowDimensions();
  const latest = met.reduce((a, x) => (x.last > a.last ? x : a));
  const [pick, setPick] = useState<GuestId>(today ?? latest.guest.id);
  const m = met.find((x) => x.guest.id === pick) ?? latest;
  const g = m.guest;
  const isToday = g.id === today;
  const epic = g.rarity === 'epic';
  const W = Math.min(width, MAX_W) - 48;
  const cell = Math.floor((W - GAP * (COLS - 1)) / COLS);
  const small = height < 700;
  const art = small ? 116 : 150;
  return (
    <View>
      <View style={[s.top, { backgroundColor: b.tint, height: art * 0.8 + 36 }, epic && s.topEpic]}>
        <GuestArt id={g.id} size={art} />
        {epic ? (
          <View style={{ position: 'absolute', width: art * 1.3, height: art * 0.8 }}>
            <Sparkles w={art * 1.3} h={art * 0.8} k={0.9} />
          </View>
        ) : null}
      </View>
      <View style={{ alignItems: 'center', marginTop: 14, minHeight: 92 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <T v="captionStrong" color={b.ink}>
            {isToday ? (m.times > 1 ? `오늘 · ${m.times}번째 만남` : '오늘 처음 만났어요') : `${m.times}번 놀러 왔어요`}
            {m.times >= REGULAR ? ' · 단골손님' : ''}
          </T>
          {GUEST_RARITY[g.rarity] ? (
            <View style={[s.badge, { backgroundColor: epic ? '#F2B12E' : b.tint }]}>
              {epic ? (
                <Svg width={11} height={11} viewBox="-10 -10 20 20">
                  <Path d={starPath(0, 0, 10, 4, 5)} fill={c.white} />
                </Svg>
              ) : null}
              <T v="captionStrong" color={epic ? c.white : b.ink}>
                {GUEST_RARITY[g.rarity]}
              </T>
            </View>
          ) : null}
        </View>
        <T v="title1" align="center" color={epic ? '#B57814' : undefined} style={{ marginTop: 2 }}>
          {isToday ? `${g.ga} 놀러 왔어요` : g.name}
        </T>
        <T v="callout" color={c.ink2} align="center" style={{ marginTop: 4 }}>
          {guestLine(g, m.times)}
        </T>
      </View>

      {met.length > 1 ? (
        <>
          <View style={s.head}>
            <T v="calloutStrong">지금까지 만난 손님</T>
            <T v="callout" color={c.ink3}>
              {met.length}명
            </T>
          </View>
          <ScrollView style={{ maxHeight: small ? cell * 1.75 : cell * 3 + GAP * 2 + 6 }} contentContainerStyle={s.grid} showsVerticalScrollIndicator={false}>
            {[...met]
              .sort((x, y) => y.last - x.last)
              .map((x) => {
                const on = x.guest.id === g.id;
                return (
                  <Pressable
                    key={x.guest.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    accessibilityLabel={`${x.guest.name}, ${x.times}번 만남${x.times >= REGULAR ? ', 단골손님' : ''}`}
                    onPress={() => setPick(x.guest.id)}
                    style={[s.cell, { width: cell, height: cell, borderColor: on ? b.deep : 'transparent', backgroundColor: on ? b.tint : c.fill }]}
                  >
                    <GuestArt id={x.guest.id} size={Math.round(cell * 0.76)} />
                    {x.times >= REGULAR ? (
                      <Svg width={13} height={12} viewBox="0 0 13 12" style={s.heart}>
                        <Path d="M6.5 11.2C2.6 8.4 0.8 6.4 0.8 4C0.8 2.1 2.2 0.9 3.8 0.9C5 0.9 6 1.6 6.5 2.6C7 1.6 8 0.9 9.2 0.9C10.8 0.9 12.2 2.1 12.2 4C12.2 6.4 10.4 8.4 6.5 11.2Z" fill={b.deep} />
                      </Svg>
                    ) : null}
                  </Pressable>
                );
              })}
          </ScrollView>
        </>
      ) : null}
      <T v="caption" color={c.ink3} align="center" style={{ marginTop: 14 }}>
        {met.length < GUESTS.length ? '참은 날마다 한 명씩 놀러 와요. 아직 못 만난 손님도 있어요' : '모든 손님을 만났어요. 다들 루파네 수조를 좋아해요'}
      </T>
      <Btn title="닫기" kind="secondary" onPress={onClose} style={{ marginTop: 14 }} />
    </View>
  );
}

const s = StyleSheet.create({
  top: { borderRadius: 24, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  topEpic: { borderWidth: 3, borderColor: '#FFC93D' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, paddingVertical: 2, borderRadius: r.pill },
  head: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 18, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
  heart: { position: 'absolute', right: 5, top: 5 },
  cell: { borderRadius: 18, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
