import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { LiverArt } from '../components/Liver';
import { Button, Screen, T } from '../components/ui';
import { usePro } from '../features/pro/ProProvider';
import { PlanId, PLANS } from '../features/pro/purchases';
import { won } from '../lib/format';
import { colors, fonts } from '../lib/theme';

const BENEFITS = [
  { t: '간 대리 AI 코치', d: '술 당길 때, 회식 전날, 언제든 무제한으로 대화' },
  { t: '월간 리포트', d: '요일별로 언제 당기는지, 아낀 돈이 어떻게 쌓였는지' },
  { t: '회식 생존 가이드 전체', d: '2차 빠지기, 사이다 건배, 주말 루틴까지' },
  { t: '자랑 카드 테마 · 금색 도장', d: '밤하늘·민트·햇살 카드와 특별한 날의 금색 도장' },
];

/** 유료 화면 (결제 아직 미연결). 닫기 쉽게, 가짜 긴박감 없이. */
export default function Paywall() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { adapter, isPro } = usePro();
  const [plan, setPlan] = useState<PlanId>('annual');
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [storePrice, setStorePrice] = useState<Partial<Record<PlanId, string>>>({});

  useEffect(() => {
    adapter.getPrices?.().then(setStorePrice, () => undefined);
  }, [adapter]);

  const close = () => {
    if (from === 'onboarding' || !router.canGoBack()) router.replace('/');
    else router.back();
  };

  async function start() {
    if (busy) return;
    setBusy(true);
    const r = await adapter.purchase(plan);
    setBusy(false);
    if (r.ok) {
      setMsg('Pro가 켜졌어요. 고마워요!');
      setTimeout(close, 900);
      return;
    }
    if (!r.message) return; // 사용자가 취소
    setMsg(adapter.live ? r.message : `${r.message} 그동안 지금 기능은 모두 무료로 쓰세요.`);
  }

  async function restore() {
    const ok = await adapter.restore();
    setMsg(ok ? '구매를 복원했어요.' : '복원할 구매가 없어요.');
  }

  const monthly = PLANS.find((p) => p.id === 'monthly')!;
  const annual = PLANS.find((p) => p.id === 'annual')!;
  const off = Math.round((1 - annual.price / (monthly.price * 12)) * 100);

  return (
    <Screen tint="violet">
      <View style={s.topRow}>
        <Pressable accessibilityRole="button" accessibilityLabel="닫기" onPress={close} style={s.close} hitSlop={10}>
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.ink} strokeWidth={2.4} strokeLinecap="round">
            <Path d="M6 6l12 12M18 6L6 18" />
          </Svg>
        </Pressable>
      </View>

      <View style={s.hero}>
        <LiverArt mood={4} size={170} />
        <Text style={s.kicker}>간쉬는날 Pro</Text>
        <T variant="display" style={s.center}>
          {'간이랑 더 오래,\n더 재밌게 쉬기'}
        </T>
      </View>

      <View style={s.list}>
        {BENEFITS.map((b) => (
          <View key={b.t} style={s.benefit}>
            <View style={s.check}>
              <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round">
                <Path d="M5 12.5l4.5 4.5L19 7.5" />
              </Svg>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.bt}>{b.t}</Text>
              <Text style={s.bd}>{b.d}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={{ gap: 10, marginTop: 18 }}>
        {[annual, monthly].map((p) => {
          const on = plan === p.id;
          return (
            <Pressable
              key={p.id}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${p.label} ${won(p.price)}`}
              onPress={() => setPlan(p.id)}
              style={[s.plan, on && s.planOn]}
            >
              <View style={[s.radio, on && s.radioOn]}>{on ? <View style={s.radioDot} /> : null}</View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={s.planName}>{p.label}</Text>
                  {p.id === 'annual' ? (
                    <View style={s.save}>
                      <Text style={s.saveText}>월간보다 {off}% 저렴</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={s.planSub}>
                  {p.id === 'annual' ? `월 ${won(Math.round(p.price / 12 / 10) * 10)}꼴 · ${p.trialDays}일 무료 체험` : `${p.trialDays}일 무료 체험`}
                </Text>
              </View>
              <Text style={s.price}>
                {storePrice[p.id] ?? won(p.price)}
                <Text style={s.per}>/{p.per}</Text>
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Button title={isPro ? 'Pro 사용 중' : '7일 무료로 시작하기'} onPress={start} disabled={busy || isPro} style={{ marginTop: 18 }} />
      {msg ? <Text style={s.msg}>{msg}</Text> : null}
      <T variant="small" style={[s.center, { marginTop: 12 }]}>
        {adapter.live
          ? '7일 무료 체험이 끝나면 선택한 요금이 자동으로 결제되고, 기간마다 자동 갱신돼요. 갱신 24시간 전까지 스토어 구독 설정에서 언제든 해지할 수 있어요.'
          : '체험이 끝나기 전에 미리 알려드리고, 언제든 해지할 수 있어요.\n지금은 결제가 연결되지 않아서 눌러도 돈이 나가지 않아요.'}
      </T>
      <View style={s.links}>
        <Pressable accessibilityRole="button" onPress={restore} hitSlop={8}>
          <Text style={s.link}>구매 복원</Text>
        </Pressable>
        <Text style={s.dot}>·</Text>
        <Pressable accessibilityRole="button" onPress={close} hitSlop={8}>
          <Text style={s.link}>무료로 계속 쓰기</Text>
        </Pressable>
      </View>
      <View style={[s.links, { marginTop: 10 }]}>
        <Pressable accessibilityRole="link" onPress={() => router.push('/legal/terms')} hitSlop={8}>
          <Text style={s.legal}>이용약관</Text>
        </Pressable>
        <Text style={s.dot}>·</Text>
        <Pressable accessibilityRole="link" onPress={() => router.push('/legal/privacy')} hitSlop={8}>
          <Text style={s.legal}>개인정보처리방침</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  legal: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.sub, textDecorationLine: 'underline' },
  topRow: { flexDirection: 'row', justifyContent: 'flex-end', paddingTop: 10 },
  close: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  hero: { alignItems: 'center' },
  kicker: { fontFamily: fonts.heavy, fontSize: 14, color: colors.violet, marginTop: 6, marginBottom: 4 },
  center: { textAlign: 'center' },
  list: { marginTop: 20, gap: 14, backgroundColor: colors.card, borderRadius: 24, padding: 20 },
  benefit: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  check: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.violet, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  bt: { fontFamily: fonts.bold, fontSize: 15.5, color: colors.ink },
  bd: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.sub, marginTop: 1 },
  plan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  planOn: { borderColor: colors.violet },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.faint, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: colors.violet },
  radioDot: { width: 11, height: 11, borderRadius: 6, backgroundColor: colors.violet },
  planName: { fontFamily: fonts.heavy, fontSize: 17, color: colors.ink },
  planSub: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.sub, marginTop: 2 },
  save: { backgroundColor: colors.violetSoft, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  saveText: { fontFamily: fonts.bold, fontSize: 11.5, color: colors.violet },
  price: { fontFamily: fonts.heavy, fontSize: 17, color: colors.ink },
  per: { fontFamily: fonts.regular, fontSize: 13, color: colors.sub },
  msg: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.violet, textAlign: 'center', marginTop: 12 },
  links: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 14 },
  link: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.sub, textDecorationLine: 'underline' },
  dot: { color: colors.faint },
});
