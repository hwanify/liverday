import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useInstall } from '../lib/pwa';
import { colors, fonts } from '../lib/theme';
import { Card } from './ui';

const KEY = 'liverday:install-dismissed';

/** 웹에서 홈 화면에 아직 안 둔 사람에게 한 번 보여주는 작은 카드 (닫으면 다시 안 뜸) */
export function InstallNudge({ ready }: { ready: boolean }) {
  const { standalone } = useInstall();
  const [dismissed, setDismissed] = useState<boolean | null>(null);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then(
      (v) => setDismissed(v === '1'),
      () => setDismissed(true),
    );
  }, []);

  if (Platform.OS !== 'web' || standalone || !ready || dismissed !== false) return null;

  const close = () => {
    setDismissed(true);
    AsyncStorage.setItem(KEY, '1').catch(() => undefined);
  };

  return (
    <Pressable accessibilityRole="button" accessibilityLabel="홈 화면에 추가하는 방법 보기" onPress={() => router.push('/install')}>
      <Card style={s.card}>
        <Image source={require('../../public/icons/icon-192.png')} style={s.icon} />
        <View style={{ flex: 1 }}>
          <Text style={s.title}>홈 화면에 추가하기</Text>
          <Text style={s.sub}>앱처럼 바로 열려요 · 방법 보기 ›</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="닫기" onPress={close} hitSlop={10} style={s.x}>
          <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors.faint} strokeWidth={2.6} strokeLinecap="round">
            <Path d="M6 6l12 12M18 6L6 18" />
          </Svg>
        </Pressable>
      </Card>
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12, paddingVertical: 14 },
  icon: { width: 44, height: 44, borderRadius: 12 },
  title: { fontFamily: fonts.heavy, fontSize: 16, color: colors.ink },
  sub: { fontFamily: fonts.regular, fontSize: 13.5, color: colors.sub, marginTop: 2 },
  x: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
});
