import { useState } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { T } from '../../ui/T';
import { c } from '../../ui/tokens';
import { disableNotify, enableNotify, notifySupported, openNotifySettings } from './notify';
import { NotifyKey } from './plan';
import { setPref, useNotifyPrefs } from './prefs';

const ROWS: { key: NotifyKey; title: string; sub: string }[] = [
  { key: 'evening', title: '저녁 알림', sub: '밤 9시, 아직 안 적은 날만' },
  { key: 'friday', title: '금요일 알림', sub: '오후 5시 반, 주말 앞두고 한마디' },
];

/** 나 탭 '알림' 묶음. 웹에선 예약 알림이 없어서 숨긴다 */
export function NotifySettings() {
  const { ready, prefs } = useNotifyPrefs();
  const [busy, setBusy] = useState<NotifyKey | null>(null);
  const [msg, setMsg] = useState<{ text: string; settings?: boolean } | null>(null);
  if (!notifySupported) return null;

  async function toggle(key: NotifyKey, on: boolean) {
    setBusy(key);
    setMsg(null);
    if (on) {
      const res = await enableNotify(key);
      if (res.ok) await setPref(key, true);
      else setMsg({ text: res.message, settings: res.openSettings });
    } else {
      await disableNotify(key);
      await setPref(key, false);
    }
    setBusy(null);
  }

  return (
    <View>
        {ROWS.map((row) => (
          <View key={row.key} style={s.row}>
            <View style={{ flex: 1 }}>
              <T v="title3">{row.title}</T>
              <T v="caption" color={c.ink3} style={{ marginTop: 1 }}>
                {row.sub}
              </T>
            </View>
            <Switch
              accessibilityLabel={row.title}
              value={prefs[row.key]}
              disabled={!ready || busy !== null}
              onValueChange={(v) => toggle(row.key, v)}
              trackColor={{ false: c.line, true: c.brand }}
              thumbColor={c.white}
            />
          </View>
        ))}
      {msg ? (
        <View style={s.msg}>
          <T v="caption" color={c.ink2} style={{ flex: 1 }}>
            {msg.text}
          </T>
          {msg.settings ? (
            <Pressable accessibilityRole="button" onPress={openNotifySettings} hitSlop={8}>
              <T v="captionStrong" style={{ textDecorationLine: 'underline' }}>
                설정 열기
              </T>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingHorizontal: 24, paddingVertical: 10 },
  msg: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8, marginHorizontal: 24 },
});
