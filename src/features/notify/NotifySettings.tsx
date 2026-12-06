import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Card, T } from '../../components/ui';
import { colors, fonts } from '../../lib/theme';
import { disableNotify, enableNotify, notifySupported, openNotifySettings } from './notify';
import { NotifyKey } from './plan';
import { setPref, useNotifyPrefs } from './prefs';

const ROWS: { key: NotifyKey; title: string; sub: string }[] = [
  { key: 'evening', title: '저녁 기록 알림', sub: '밤 9시 · 오늘 기록했으면 안 울려요' },
  { key: 'friday', title: '금요일 응원', sub: '금요일 오후 5시 반 · 약속 전에 한마디' },
];

/** 나 탭 '알림' 묶음. 웹에선 예약 알림이 없어서 숨긴다 */
export function NotifySettings({ labelStyle }: { labelStyle?: object }) {
  const { ready, prefs } = useNotifyPrefs();
  const [busy, setBusy] = useState<NotifyKey | null>(null);
  const [msg, setMsg] = useState<{ text: string; settings?: boolean } | null>(null);
  if (!notifySupported) return null;

  async function toggle(key: NotifyKey, on: boolean) {
    setBusy(key);
    setMsg(null);
    if (on) {
      const r = await enableNotify(key);
      if (r.ok) await setPref(key, true);
      else setMsg({ text: r.message, settings: r.openSettings });
    } else {
      await disableNotify(key);
      await setPref(key, false);
    }
    setBusy(null);
  }

  return (
    <>
      <T variant="label" style={labelStyle}>
        알림
      </T>
      <Card style={s.list}>
        {ROWS.map((r, i) => (
          <View key={r.key} style={[s.row, i < ROWS.length - 1 && s.rowLine]}>
            <View style={{ flex: 1 }}>
              <Text style={s.title}>{r.title}</Text>
              <Text style={s.sub}>{r.sub}</Text>
            </View>
            <Switch
              accessibilityLabel={r.title}
              value={prefs[r.key]}
              disabled={!ready || busy !== null}
              onValueChange={(v) => toggle(r.key, v)}
              trackColor={{ false: colors.line, true: colors.mint }}
              thumbColor={colors.white}
            />
          </View>
        ))}
      </Card>
      {msg ? (
        <View style={s.msg}>
          <Text style={s.msgText}>{msg.text}</Text>
          {msg.settings ? (
            <Pressable accessibilityRole="button" onPress={openNotifySettings} hitSlop={8}>
              <Text style={s.msgLink}>설정 열기 ›</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </>
  );
}

const s = StyleSheet.create({
  list: { paddingVertical: 4, paddingHorizontal: 18 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64 },
  rowLine: { borderBottomWidth: 1, borderColor: colors.line },
  title: { fontFamily: fonts.bold, fontSize: 15.5, color: colors.ink },
  sub: { fontFamily: fonts.regular, fontSize: 13, color: colors.sub, marginTop: 2 },
  msg: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8, marginHorizontal: 6 },
  msgText: { flex: 1, fontFamily: fonts.regular, fontSize: 13, color: colors.sub, lineHeight: 19 },
  msgLink: { fontFamily: fonts.bold, fontSize: 13, color: colors.violet },
});
