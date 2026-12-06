import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StampMark, StampSlot, tiltFor } from '../components/StampMark';
import { BackLink, Card, Screen, StepButton, T } from '../components/ui';
import { usePro } from '../features/pro/ProProvider';
import { fromKey } from '../lib/date';
import { BOARD_SIZE, collectStamps, isSpecial } from '../lib/stamps';
import { colors, fonts } from '../lib/theme';
import { useAppStore } from '../state/AppStore';

/** 칭찬 도장판 + 모은 간 한마디 */
export default function Stamps() {
  const { loaded, data } = useAppStore();
  const { isPro } = usePro();
  const all = data.settings ? collectStamps(data.settings, data.checkins) : [];
  const boards = Math.max(1, Math.ceil((all.length + 1) / BOARD_SIZE));
  const [board, setBoard] = useState<number | null>(null);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  if (!data.settings) return <Redirect href="/onboarding" />;

  const cur = board ?? boards - 1;
  const from = cur * BOARD_SIZE;
  const left = BOARD_SIZE - (all.length - (boards - 1) * BOARD_SIZE);

  return (
    <Screen>
      <BackLink title="칭찬 도장" />

      <Card style={s.sum}>
        <View style={{ flex: 1 }}>
          <Text style={s.sumLabel}>모은 칭찬 도장</Text>
          <Text style={s.sumValue}>
            {all.length}
            <Text style={s.sumUnit}>개</Text>
          </Text>
          <Text style={s.sumSub}>
            {boards}번째 도장판 · 다 채우기까지 {left}개
          </Text>
        </View>
        <StampMark size={74} tilt={-8} />
      </Card>

      <Card style={{ marginTop: 14 }}>
        <View style={s.boardHead}>
          <StepButton label="‹" accessibilityLabel="이전 도장판" disabled={cur <= 0} onPress={() => setBoard(cur - 1)} />
          <Text style={s.boardTitle}>도장판 {cur + 1}</Text>
          <StepButton label="›" accessibilityLabel="다음 도장판" disabled={cur >= boards - 1} onPress={() => setBoard(cur + 1)} />
        </View>
        <View style={s.grid}>
          {Array.from({ length: BOARD_SIZE }).map((_, i) => {
            const st = all[from + i];
            const no = from + i + 1;
            return (
              <View key={no} style={s.cell} accessibilityLabel={st ? `${no}번째 도장, ${fromKey(st.date).getMonth() + 1}월 ${fromKey(st.date).getDate()}일` : `${no}번째 빈 칸`}>
                {st ? (
                  <StampMark size={50} tilt={tiltFor(no)} kind={isSpecial(no) ? (isPro ? 'gold' : 'special') : 'normal'} label={isSpecial(no) ? '★' : '쉼'} />
                ) : (
                  <StampSlot size={50} no={no} />
                )}
              </View>
            );
          })}
        </View>
        <T variant="small" style={{ marginTop: 12 }}>
          ‘안 마심’으로 기록한 날마다 도장을 하나 찍어줘요. 7번째마다 특별 도장!
        </T>
        {!isPro ? (
          <Pressable accessibilityRole="button" onPress={() => router.push('/paywall?from=stamps')} style={s.pro}>
            <Text style={s.proText}>
              Pro는 특별 도장이 <Text style={s.proLink}>금색 도장</Text>으로 바뀌어요 ›
            </Text>
          </Pressable>
        ) : null}
      </Card>

      <T variant="h2" style={{ marginTop: 24, marginLeft: 4, marginBottom: 10 }}>
        모은 간 한마디
      </T>
      {all.length === 0 ? (
        <Card>
          <T variant="sub">{'오늘 ‘안 마심’을 기록하면 첫 도장과\n간 한마디 카드를 받을 수 있어요.'}</T>
        </Card>
      ) : (
        <View style={{ gap: 10 }}>
          {[...all].reverse().map((st) => {
            const d = fromKey(st.date);
            return (
              <Card key={st.date} style={s.line}>
                <Text style={s.lineMeta}>
                  {st.no}번째 · {d.getMonth() + 1}월 {d.getDate()}일 · {st.streak}일째
                </Text>
                <Text style={s.lineText}>“{st.line}”</Text>
              </Card>
            );
          })}
        </View>
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  sum: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  sumLabel: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.sub },
  sumValue: { fontFamily: fonts.heavy, fontSize: 40, color: colors.ink, letterSpacing: -1 },
  sumUnit: { fontFamily: fonts.bold, fontSize: 18 },
  sumSub: { fontFamily: fonts.regular, fontSize: 13, color: colors.sub },
  boardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  boardTitle: { fontFamily: fonts.heavy, fontSize: 17, color: colors.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 10 },
  cell: { width: '20%', alignItems: 'center' },
  pro: { marginTop: 12, backgroundColor: colors.sunSoft, borderRadius: 14, padding: 12 },
  proText: { fontFamily: fonts.regular, fontSize: 13.5, color: colors.ink },
  proLink: { fontFamily: fonts.bold, color: '#B07D00' },
  line: { gap: 6, padding: 18 },
  lineMeta: { fontFamily: fonts.bold, fontSize: 12, color: colors.primaryDark },
  lineText: { fontFamily: fonts.bold, fontSize: 15.5, lineHeight: 23, color: colors.ink },
});
