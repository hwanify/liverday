import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { won } from '../core/format';
import { FREE_HABITS } from '../core/habits';
import { COACH_LIVE } from '../features/coach/client';
import { FREE_PER_DAY } from '../features/coach/store';
import { usePro } from '../features/pro/ProProvider';
import { PlanId, PLANS } from '../features/pro/purchases';
import { BUDDY_LIST, WATER } from '../ui/buddy';
import { Btn } from '../ui/Button';
import { Icon, IconName } from '../ui/Icon';
import { T } from '../ui/T';
import { c, MAX_W, r } from '../ui/tokens';

/** 지금 실제로 Pro 로 열리는 것만 적는다 */
const BENEFITS: { icon: IconName; t: string; d: string }[] = [
  { icon: 'plus', t: '습관 무제한', d: `무료는 ${FREE_HABITS}개까지, Pro는 몇 개든 같이 참아요` },
  // 고르는 대화는 원래 제한이 없다. AI 대화가 켜져 있을 때만 파는 것
  ...(COACH_LIVE ? [{ icon: 'chat' as IconName, t: '루파와 무제한 대화', d: `무료는 하루 ${FREE_PER_DAY}번, Pro는 참기 힘들 때 언제든` }] : []),
  { icon: 'heart', t: '루파 네 마리 모두와 함께', d: '습관마다 친구가 한 마리씩 붙어요' },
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
      <ScrollView contentContainerStyle={{ alignItems: 'center', paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <View style={s.page}>
          <View style={s.topRow}>
            <Pressable accessibilityRole="button" accessibilityLabel="닫기" onPress={close} style={s.close} hitSlop={10}>
              <Icon name="close" size={20} color={c.ink} stroke={2.2} />
            </Pressable>
          </View>

          <View style={s.hero}>
            <View style={s.group}>
              {BUDDY_LIST.map((b, i) => (
                <Image
                  key={b.id}
                  source={b.hello}
                  style={{ width: 92, height: 92, marginLeft: i ? -22 : 0, marginBottom: i % 3 ? 0 : 8 }}
                  accessibilityIgnoresInvertColors
                />
              ))}
            </View>
            <T v="captionStrong" color={c.brandInk} style={{ marginTop: 18 }}>
              PRO
            </T>
            <T v="title1" align="center" style={{ marginTop: 4, fontSize: 28, lineHeight: 37 }}>
              루파랑 끝까지,{'\n'}더 든든하게
            </T>
          </View>

          <View style={s.list}>
            {BENEFITS.map((b) => (
              <View key={b.t} style={s.benefit}>
                <View style={s.benefitIcon}>
                  <Icon name={b.icon} size={18} color={c.brandInk} stroke={2.2} />
                </View>
                <View style={{ flex: 1 }}>
                  <T v="bodyStrong">{b.t}</T>
                  <T v="caption" color={c.ink3} style={{ marginTop: 1 }}>
                    {b.d}
                  </T>
                </View>
              </View>
            ))}
          </View>

          <View style={{ gap: 10, marginTop: 20 }} accessibilityRole="radiogroup">
            {[annual, monthly].map((p) => {
              const on = plan === p.id;
              return (
                <Pressable
                  key={p.id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={`${p.label} ${won(p.price)}`}
                  onPress={() => setPlan(p.id)}
                  style={[s.plan, on && s.planOn]}
                >
                  <View style={[s.radio, on && s.radioOn]}>{on ? <View style={s.radioDot} /> : null}</View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <T v="title3">{p.label}</T>
                      {p.id === 'annual' ? (
                        <View style={s.save}>
                          <T v="micro" color={c.brandInk}>
                            월간보다 {off}% 저렴
                          </T>
                        </View>
                      ) : null}
                    </View>
                    <T v="caption" color={c.ink3} style={{ marginTop: 2 }}>
                      {p.id === 'annual' ? `월 ${won(Math.round(p.price / 12 / 10) * 10)}꼴 · ${p.trialDays}일 무료 체험` : `${p.trialDays}일 무료 체험`}
                    </T>
                  </View>
                  <T v="title3" style={{ fontVariant: ['tabular-nums'] }}>
                    {storePrice[p.id] ?? won(p.price)}
                    <T v="caption" color={c.ink3}>
                      /{p.per}
                    </T>
                  </T>
                </Pressable>
              );
            })}
          </View>

          <Btn title={isPro ? 'Pro 사용 중' : '7일 무료로 시작하기'} onPress={start} disabled={busy || isPro} busy={busy} style={{ marginTop: 18 }} />
          {msg ? (
            <T v="calloutStrong" color={c.brandInk} align="center" style={{ marginTop: 12 }}>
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
            <T v="caption" color={c.mute}>
              ·
            </T>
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
            <T v="caption" color={c.mute}>
              ·
            </T>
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
  page: { width: '100%', maxWidth: MAX_W, paddingHorizontal: 20 },
  topRow: { flexDirection: 'row', justifyContent: 'flex-end', paddingTop: 6 },
  close: { width: 40, height: 40, borderRadius: 20, backgroundColor: c.fill, alignItems: 'center', justifyContent: 'center' },
  hero: { alignItems: 'center' },
  group: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    alignSelf: 'stretch',
    backgroundColor: WATER.tint,
    borderRadius: 28,
    paddingTop: 22,
    paddingBottom: 12,
    marginTop: 4,
  },
  list: { marginTop: 22, gap: 16, backgroundColor: c.fill, borderRadius: r.lg, padding: 18 },
  benefit: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  benefitIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: c.white, alignItems: 'center', justifyContent: 'center' },
  plan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: r.lg,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderWidth: 1.5,
    borderColor: c.line,
  },
  planOn: { borderColor: c.ink, borderWidth: 2 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: c.mute, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: c.ink },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: c.ink },
  save: { backgroundColor: c.brandSoft, borderRadius: r.pill, paddingHorizontal: 8, paddingVertical: 3 },
  links: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 16 },
  underline: { textDecorationLine: 'underline' },
});
