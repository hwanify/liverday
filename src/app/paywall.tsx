import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { won } from '../core/format';
import { FREE_HABITS } from '../core/habits';
import { AI_PER_DAY, COACH_LIVE } from '../features/coach/client';
import { usePro } from '../features/pro/ProProvider';
import { PlanId, PLANS } from '../features/pro/purchases';
import { BUDDY_LIST } from '../ui/buddy';
import { Btn } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { T } from '../ui/T';
import { c, MAX_W } from '../ui/tokens';

/** 지금 실제로 Pro 로 열리는 것만 적는다 */
const BENEFITS: string[] = [
  // 고르는 대화는 모두 무료. 서버가 연결돼 있을 때만 파는 것
  ...(COACH_LIVE ? [`하고 싶은 말을 적으면 루파가 답해요. 하루 ${AI_PER_DAY}번까지예요.`] : []),
  `습관을 몇 개든 같이 참아요. 무료는 ${FREE_HABITS}개까지예요.`,
];

/** 유료 화면 (결제 아직 미연결). 닫기 쉽게, 가짜 긴박감 없이. */
export default function Paywall() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { adapter, isPro, selling } = usePro();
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
    const res = await adapter.purchase(plan);
    setBusy(false);
    if (res.ok) {
      setMsg('Pro가 켜졌어요. 고마워요!');
      setTimeout(close, 900);
      return;
    }
    if (!res.message) return; // 사용자가 취소
    setMsg(adapter.live ? res.message : `${res.message} 그동안 지금 기능은 모두 무료로 쓰세요.`);
  }

  async function restore() {
    const ok = await adapter.restore();
    setMsg(ok ? '구매를 복원했어요.' : '복원할 구매가 없어요.');
  }

  const monthly = PLANS.find((p) => p.id === 'monthly')!;
  const annual = PLANS.find((p) => p.id === 'annual')!;
  const off = Math.round((1 - annual.price / (monthly.price * 12)) * 100);

  // 살 수 없을 땐 파는 화면을 보여 주지 않는다
  if (!selling) return <Redirect href="/" />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ alignItems: 'center', paddingBottom: 24 }} showsVerticalScrollIndicator={false} alwaysBounceVertical={false}>
        <View style={s.page}>
          <View style={s.topRow}>
            <Pressable accessibilityRole="button" accessibilityLabel="닫기" onPress={close} style={s.close} hitSlop={10}>
              <Icon name="close" size={24} color={c.ink} stroke={2} />
            </Pressable>
          </View>

          <View style={s.group}>
            {BUDDY_LIST.map((b, i) => (
              <Image key={b.id} source={b.hello} style={{ width: 92, height: 92, marginLeft: i ? -8 : 0 }} accessibilityIgnoresInvertColors />
            ))}
          </View>
          <T v="title1" style={{ marginTop: 20 }}>
            백일루파 Pro
          </T>
          <View style={{ gap: 6, marginTop: 8 }}>
            {BENEFITS.map((t) => (
              <T key={t} v="body" color={c.ink2}>
                {t}
              </T>
            ))}
          </View>

          <View style={{ marginTop: 26 }} accessibilityRole="radiogroup">
            {[annual, monthly].map((p) => {
              const on = plan === p.id;
              return (
                <Pressable
                  key={p.id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={`${p.label} ${won(p.price)}`}
                  onPress={() => setPlan(p.id)}
                  style={s.plan}
                >
                  <View style={[s.radio, on && s.radioOn]} />
                  <View style={{ flex: 1 }}>
                    <T v="title3">{p.label}</T>
                    {p.id === 'annual' ? (
                      <T v="callout" color={c.ink2}>
                        한 달 {won(Math.round(p.price / 12 / 10) * 10)}꼴, 월간보다 {off}% 싸요
                      </T>
                    ) : null}
                  </View>
                  <T v="title3" style={{ fontVariant: ['tabular-nums'] }}>
                    {storePrice[p.id] ?? won(p.price)}
                  </T>
                </Pressable>
              );
            })}
          </View>

          <Btn title={isPro ? 'Pro 사용 중' : '7일 무료로 시작하기'} onPress={start} disabled={busy || isPro} busy={busy} style={{ marginTop: 18 }} />
          {msg ? (
            <T v="bodyStrong" align="center" style={{ marginTop: 12 }}>
              {msg}
            </T>
          ) : null}
          <T v="caption" color={c.ink3} align="center" style={{ marginTop: 12 }}>
            {adapter.live
              ? '7일 무료 체험이 끝나면 선택한 요금이 자동으로 결제되고, 기간마다 자동 갱신돼요. 갱신 24시간 전까지 스토어 구독 설정에서 언제든 해지할 수 있어요.'
              : '지금은 결제를 열기 전이에요. 눌러도 돈이 나가지 않아요.'}
          </T>

          <View style={s.links}>
            <Pressable accessibilityRole="button" onPress={restore} hitSlop={8}>
              <T v="captionStrong" color={c.ink2} style={s.underline}>
                구매 복원
              </T>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={close} hitSlop={8}>
              <T v="captionStrong" color={c.ink2} style={s.underline}>
                무료로 계속 쓰기
              </T>
            </Pressable>
          </View>
          <View style={[s.links, { marginTop: 10 }]}>
            <Pressable accessibilityRole="link" onPress={() => router.push('/legal/terms')} hitSlop={8}>
              <T v="caption" color={c.ink3} style={s.underline}>
                이용약관
              </T>
            </Pressable>
            <Pressable accessibilityRole="link" onPress={() => router.push('/legal/privacy')} hitSlop={8}>
              <T v="caption" color={c.ink3} style={s.underline}>
                개인정보처리방침
              </T>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  page: { width: '100%', maxWidth: MAX_W, paddingHorizontal: 24 },
  topRow: { flexDirection: 'row', justifyContent: 'flex-end', paddingTop: 6 },
  close: { width: 44, height: 44, marginRight: -10, alignItems: 'center', justifyContent: 'center' },
  group: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center' },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 68, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#DCDCE2' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: '#D0D0D7' },
  radioOn: { borderColor: c.ink, borderWidth: 7 },
  links: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 20, marginTop: 16 },
  underline: { textDecorationLine: 'underline' },
});
