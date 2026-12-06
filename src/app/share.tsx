import AsyncStorage from '@react-native-async-storage/async-storage';
import { Redirect, router } from 'expo-router';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import type { LiverMood } from '../components/Liver';
import { Lock } from '../components/Lock';
import { BackLink, Button, Screen, T } from '../components/ui';
import { usePro } from '../features/pro/ProProvider';
import { ShareStage } from '../features/share/ShareStage';
import { CardData, CardTheme, findTheme, StageHandle, THEMES } from '../features/share/types';
import { bottles, won } from '../lib/format';
import { colors, fonts } from '../lib/theme';
import { useAppStore } from '../state/AppStore';

/** 자랑 카드: 인스타 스토리 크기 이미지로 저장·공유 (웹은 canvas, 앱은 view-shot) */
export default function Share() {
  const { loaded, data, stats } = useAppStore();
  const stage = useRef<StageHandle>(null);
  const [ready, setReady] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { isPro } = usePro();
  const [theme, setTheme] = useState<CardTheme>(THEMES[0]);

  // 마지막에 고른 테마 기억
  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY).then((id) => setTheme(findTheme(id)), () => undefined);
  }, []);

  function pick(t: CardTheme) {
    setTheme(t);
    setMsg(null);
    AsyncStorage.setItem(THEME_KEY, t.id).catch(() => undefined);
  }

  const mood: LiverMood = !stats ? 2 : stats.hangover ? 'hangover' : stats.level >= 2 ? stats.level : 2;
  const card = useMemo<CardData | null>(() => {
    if (!stats) return null;
    const zero = stats.streak === 0;
    return {
      big: zero ? stats.totalRestDays : stats.streak,
      unit: zero ? '일' : '일째',
      caption: zero ? '지금까지 같이 쉰 날' : '연속 간 쉬는 날',
      money: won(stats.savedMoney),
      bottles: `${bottles(stats.savedBottles)}병`,
      restDays: `${stats.totalRestDays}일`,
    };
  }, [stats]);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  if (!data.settings || !stats) return <Redirect href="/onboarding" />;

  // Pro 테마는 미리 보기까지 무료, 저장할 때 Pro
  const locked = theme.pro && !isPro;

  async function onShare() {
    if (locked) {
      router.push('/paywall?from=share');
      return;
    }
    if (!stage.current || busy) return;
    setBusy(true);
    setMsg(null);
    const r = await stage.current.share();
    setBusy(false);
    if (r === 'downloaded') setMsg('이미지를 저장했어요. 사진첩이나 다운로드 폴더를 확인해 주세요.');
    if (r === 'failed') setMsg('이미지를 만들지 못했어요. 잠시 뒤 다시 해볼래요?');
  }

  return (
    <Screen>
      <BackLink title="자랑 카드" />
      <T variant="sub" style={{ marginTop: 6 }}>
        인스타 스토리에 딱 맞는 크기예요. 기록 내용(메모·기분)은 들어가지 않아요.
      </T>

      <ShareStage ref={stage} data={card} mood={mood} theme={theme} onReady={setReady} />

      <ThemePicker value={theme} onPick={pick} isPro={isPro} />
      {!isPro ? (
        <T variant="small" style={s.hint}>
          밤하늘·민트·햇살은 Pro 테마예요. 미리 보기는 마음껏!
        </T>
      ) : null}

      <Button
        title={locked ? `${theme.name} 테마로 저장하기 · Pro` : Platform.OS === 'web' ? '이미지 저장 · 공유하기' : '이미지 공유하기'}
        onPress={onShare}
        disabled={!locked && (!ready || busy)}
        style={{ marginTop: 14 }}
      />
      {msg ? <Text style={s.msg}>{msg}</Text> : null}
    </Screen>
  );
}

const THEME_KEY = 'liverday:card-theme';

function ThemePicker({ value, onPick, isPro }: { value: CardTheme; onPick: (t: CardTheme) => void; isPro: boolean }) {
  const base = `sw${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <View style={s.themes} accessibilityRole="radiogroup" accessibilityLabel="카드 테마">
      {THEMES.map((t) => {
        const on = t.id === value.id;
        const locked = t.pro && !isPro;
        return (
          <Pressable
            key={t.id}
            accessibilityRole="radio"
            aria-checked={on}
            accessibilityLabel={`${t.name} 테마${locked ? ', Pro' : ''}`}
            onPress={() => onPick(t)}
            style={s.themeItem}
          >
            <View style={[s.swatch, on && s.swatchOn]}>
              <Svg width={40} height={40}>
                <Defs>
                  <LinearGradient id={`${base}${t.id}`} x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor={t.bg[0]} />
                    <Stop offset="1" stopColor={t.bg[2]} />
                  </LinearGradient>
                </Defs>
                <Circle cx={20} cy={20} r={19.5} fill={`url(#${base}${t.id})`} stroke="rgba(0,0,0,0.06)" />
                <Circle cx={20} cy={20} r={6} fill={t.accent} />
              </Svg>
              {locked ? (
                <View style={s.lockBadge}>
                  <Lock size={11} color={colors.white} />
                </View>
              ) : null}
            </View>
            <Text style={[s.themeName, on && s.themeNameOn]}>{t.name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  themes: { flexDirection: 'row', justifyContent: 'center', gap: 18, marginTop: 18 },
  themeItem: { alignItems: 'center', gap: 6 },
  swatch: { width: 48, height: 48, borderRadius: 24, borderWidth: 2.5, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  swatchOn: { borderColor: colors.violet },
  lockBadge: {
    position: 'absolute',
    right: -4,
    bottom: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.bg,
  },
  themeName: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.sub },
  themeNameOn: { fontFamily: fonts.bold, color: colors.ink },
  hint: { textAlign: 'center', marginTop: 10 },
  msg: { fontFamily: fonts.regular, fontSize: 13.5, color: colors.sub, textAlign: 'center', marginTop: 12 },
});
