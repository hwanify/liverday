import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BackLink, Button, Card, Screen, T } from '../components/ui';
import { canPickBackup, pickBackupText, saveBackupFile } from '../lib/backupFile';
import { formatKorean, todayKey } from '../lib/date';
import { fromBackup, toBackup } from '../lib/storage';
import { colors, fonts } from '../lib/theme';
import { AppData } from '../lib/types';
import { useAppStore } from '../state/AppStore';

/** 기록 관리: 개인정보 안내, 백업 저장/불러오기, 전체 초기화 (웹에서도 되는 화면 안 확인창) */
export default function DataScreen() {
  const { data, replaceAll, resetAll } = useAppStore();
  const [msg, setMsg] = useState<string | null>(null);
  const [incoming, setIncoming] = useState<AppData | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const days = Object.keys(data.checkins).length;

  async function save() {
    const r = await saveBackupFile(`liverday-backup-${todayKey()}.json`, toBackup(data));
    setMsg(
      r === 'downloaded'
        ? '백업 파일을 저장했어요. 다운로드 폴더(파일 앱)에서 찾을 수 있어요.'
        : r === 'copied'
          ? '백업 내용을 복사했어요. 메모 앱 등에 붙여 넣어 보관하세요.'
          : '저장하지 못했어요. 잠시 뒤 다시 해 주세요.',
    );
  }

  async function pick() {
    setMsg(null);
    const text = await pickBackupText();
    if (text == null) return;
    const d = fromBackup(text);
    if (!d) {
      setMsg('간쉬는날 백업 파일이 아니에요. 다른 파일을 골라 주세요.');
      return;
    }
    setIncoming(d);
  }

  async function applyIncoming() {
    if (!incoming) return;
    await replaceAll(incoming);
    setIncoming(null);
    setMsg('백업을 불러왔어요.');
  }

  async function reset() {
    await resetAll();
    router.replace('/onboarding');
  }

  return (
    <Screen>
      <BackLink title="기록 관리" />

      <Card style={s.privacy}>
        <Text style={s.privacyTitle}>기록은 이 기기에만 있어요</Text>
        <T variant="sub" style={{ marginTop: 6 }}>
          서버로 보내지 않고, 회원가입도 없어요. 대신 브라우저 데이터를 지우거나 폰을 바꾸면 기록도 사라져요. 가끔 백업 파일로 저장해 두세요.
        </T>
      </Card>

      <T variant="label" style={s.group}>
        백업
      </T>
      <Card>
        <Text style={s.rowTitle}>지금 기록 {days}일</Text>
        <T variant="sub" style={{ marginTop: 2 }}>
          {data.settings ? `${formatKorean(data.settings.startDate)}부터` : '아직 시작 전'}
        </T>
        <Button title="백업 파일로 저장" variant="dark" onPress={save} style={{ marginTop: 14 }} />
        {canPickBackup ? <Button title="백업 불러오기" variant="outline" onPress={pick} style={{ marginTop: 10 }} /> : null}
        {msg ? <Text style={s.msg}>{msg}</Text> : null}
      </Card>

      {incoming ? (
        <Card style={s.confirm}>
          <Text style={s.confirmTitle}>이 백업으로 바꿀까요?</Text>
          <T variant="sub" style={{ marginTop: 4 }}>
            {formatKorean(incoming.settings!.startDate)}부터 · 기록 {Object.keys(incoming.checkins).length}일{'\n'}지금 기록은 이 백업 내용으로 바뀌어요.
          </T>
          <View style={s.btnRow}>
            <Button title="취소" variant="outline" onPress={() => setIncoming(null)} style={{ flex: 1 }} />
            <Button title="바꾸기" onPress={applyIncoming} style={{ flex: 1 }} />
          </View>
        </Card>
      ) : null}

      <T variant="label" style={s.group}>
        처음부터
      </T>
      <Card>
        {!confirmReset ? (
          <>
            <T variant="sub">기록, 도장, 설정을 모두 지우고 처음 화면으로 돌아가요.</T>
            <Button title="모든 기록 지우기" variant="soft" onPress={() => setConfirmReset(true)} style={{ marginTop: 12 }} />
          </>
        ) : (
          <>
            <Text style={s.confirmTitle}>정말 다 지울까요?</Text>
            <T variant="sub" style={{ marginTop: 4 }}>
              지운 기록은 되돌릴 수 없어요. 혹시 모르니 먼저 백업 파일로 저장해 두는 걸 추천해요.
            </T>
            <View style={s.btnRow}>
              <Button title="취소" variant="outline" onPress={() => setConfirmReset(false)} style={{ flex: 1 }} />
              <Button title="다 지우기" variant="dark" onPress={reset} style={{ flex: 1 }} />
            </View>
          </>
        )}
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({
  privacy: { marginTop: 12, backgroundColor: colors.mintSoft, boxShadow: 'none' },
  privacyTitle: { fontFamily: fonts.heavy, fontSize: 17, color: '#0E7A5A' },
  group: { marginTop: 22, marginBottom: 8, marginLeft: 6 },
  rowTitle: { fontFamily: fonts.heavy, fontSize: 17, color: colors.ink },
  msg: { fontFamily: fonts.bold, fontSize: 13.5, lineHeight: 20, color: colors.primaryDark, marginTop: 12 },
  confirm: { marginTop: 12, borderWidth: 2, borderColor: colors.primary },
  confirmTitle: { fontFamily: fonts.heavy, fontSize: 17, color: colors.ink },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
});
