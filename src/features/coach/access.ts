import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { usePro } from '../pro/ProProvider';
import { COACH_LIVE, Who } from './client';

const PASS_KEY = 'liverday:coach:pass';
const AGREED_KEY = 'liverday:coach:agreed';

/**
 * AI 대화를 쓸 수 있는지. 구독자(또는 테스트 코드)이고, 무엇이 어디로 가는지 보고 직접 켠 사람만.
 * 화면이 보일 때마다 다시 읽는다 (켜기 화면과 대화 탭이 따로 떠 있어서).
 */
export function useAiChat() {
  const { adapter, selling, subscribed } = usePro();
  const [saved, setSaved] = useState<{ pass: string | null; agreedAt: string | null } | null>(null);

  useFocusEffect(
    useCallback(() => {
      let here = true;
      AsyncStorage.multiGet([PASS_KEY, AGREED_KEY])
        .then((x) => here && setSaved({ pass: x[0][1], agreedAt: x[1][1] }))
        .catch(() => here && setSaved({ pass: null, agreedAt: null }));
      return () => {
        here = false;
      };
    }, []),
  );

  const pass = saved?.pass ?? null;
  const agreedAt = saved?.agreedAt ?? null;
  const member = subscribed || !!pass;

  const setPass = useCallback(async (v: string | null) => {
    setSaved((s) => ({ agreedAt: s?.agreedAt ?? null, pass: v }));
    await (v ? AsyncStorage.setItem(PASS_KEY, v) : AsyncStorage.removeItem(PASS_KEY)).catch(() => undefined);
  }, []);
  /** 켜기(지금부터 나눈 말만 보낸다) / 끄기 */
  const setOn = useCallback(async (on: boolean) => {
    const at = on ? new Date().toISOString() : null;
    setSaved((s) => ({ pass: s?.pass ?? null, agreedAt: at }));
    await (at ? AsyncStorage.setItem(AGREED_KEY, at) : AsyncStorage.removeItem(AGREED_KEY)).catch(() => undefined);
  }, []);
  const who = useCallback(async (): Promise<Who> => {
    const rc = subscribed ? await adapter.userId?.().catch(() => null) : null;
    return { ...(rc ? { rc } : null), ...(pass ? { pass } : null) };
  }, [adapter, subscribed, pass]);

  return {
    ready: saved !== null,
    /** 서버가 연결된 앱인지. 아니면 AI 대화를 아예 보여 주지 않는다 */
    live: COACH_LIVE,
    member,
    agreedAt,
    on: COACH_LIVE && member && !!agreedAt,
    /** Pro 로 살 수 있는지 / 테스트 코드를 받는지 (결제가 열리면 코드 칸은 사라진다) */
    selling,
    codes: !adapter.live,
    pass,
    setPass,
    setOn,
    who,
  };
}
