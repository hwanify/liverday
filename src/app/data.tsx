import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { Data } from '../core/model';
import { fromBackup, toBackup } from '../core/storage';
import { backupBy, canPickBackup, pickBackupText, saveBackupFile } from '../lib/backupFile';
import { todayKey } from '../lib/date';
import { useStore } from '../state/Store';
import { Btn } from '../ui/Button';
import { Page } from '../ui/Page';
import { Sheet } from '../ui/Sheet';
import { T } from '../ui/T';
import { c } from '../ui/tokens';

/** 기록 관리: 백업 저장/불러오기, 전체 지우기 (확인은 화면 안 시트로, 웹에서도 동작) */
export default function DataScreen() {
  const { data, replaceAll, resetAll } = useStore();
  const [msg, setMsg] = useState<string | null>(null);
  const [incoming, setIncoming] = useState<Data | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/me'));
  /** 폰 앱은 파일 대신 복사·붙여넣기 */
  const copy = backupBy === 'copy';

  async function save() {
    const res = await saveBackupFile(`baegil-lupa-backup-${todayKey()}.json`, toBackup(data));
    setMsg(
      res === 'downloaded'
        ? '백업 파일을 저장했어요. 다운로드 폴더(파일 앱)에서 찾을 수 있어요.'
        : res === 'copied'
          ? '백업을 복사했어요. 메모 앱에 붙여 넣어 두세요.'
          : '저장하지 못했어요. 잠시 뒤 다시 해 주세요.',
    );
  }

  async function pick() {
    setMsg(null);
    const text = await pickBackupText();
    if (text == null) return;
    const d = fromBackup(text);
    if (!d) {
      setMsg(copy ? '복사된 내용이 백일루파 백업이 아니에요. 보관해 둔 백업을 처음부터 끝까지 복사한 다음 다시 눌러 주세요.' : '백일루파(또는 간쉬는날) 백업 파일이 아니에요. 다른 파일을 골라 주세요.');
      return;
    }
    setIncoming(d);
  }

  return (
    <Page onBack={back}>
      <View style={s.pad}>
        <T v="title1">백업</T>
        <T v="body" color={c.ink2} style={{ marginTop: 6 }}>
          {copy
            ? '기록은 이 폰에만 있어요. 폰을 바꾸기 전에 백업을 복사해서 메모 앱에 붙여 넣어 두세요.'
            : '기록은 이 폰에만 있어요. 폰을 바꾸거나 브라우저 데이터를 지우기 전에 파일로 저장해 두세요.'}
        </T>
        <Btn title={copy ? '백업 복사하기' : '파일로 저장'} onPress={save} style={{ marginTop: 26 }} />
        {canPickBackup ? <Btn title={copy ? '복사한 백업 불러오기' : '파일에서 불러오기'} kind="secondary" onPress={pick} style={{ marginTop: 8 }} /> : null}
        {msg ? (
          <T v="body" style={{ marginTop: 16 }}>
            {msg}
          </T>
        ) : null}
        <Pressable accessibilityRole="button" onPress={() => setConfirmReset(true)} style={s.reset}>
          <T v="body" color={c.ink2} style={{ textDecorationLine: 'underline' }}>
            모든 기록 지우고 처음부터
          </T>
        </Pressable>
      </View>

      <Sheet open={!!incoming} onClose={() => setIncoming(null)}>
        <T v="title2">이 백업으로 바꿀까요?</T>
        <T v="callout" color={c.ink2} style={{ marginTop: 6 }}>
          {incoming ? `습관 ${incoming.habits.length}개 (${incoming.habits.map((h) => h.name).join(', ')})` : ''}
          {'\n'}지금 기록은 이 백업 내용으로 바뀌어요.
        </T>
        <View style={s.row}>
          <Btn title="취소" kind="secondary" onPress={() => setIncoming(null)} style={{ flex: 1 }} />
          <Btn
            title="바꾸기"
            onPress={async () => {
              if (incoming) await replaceAll(incoming);
              setIncoming(null);
              setMsg('백업을 불러왔어요.');
            }}
            style={{ flex: 2 }}
          />
        </View>
      </Sheet>

      <Sheet open={confirmReset} onClose={() => setConfirmReset(false)}>
        <T v="title2">정말 다 지울까요?</T>
        <T v="callout" color={c.ink2} style={{ marginTop: 6 }}>
          지운 기록은 되돌릴 수 없어요.
        </T>
        <View style={s.row}>
          <Btn title="취소" kind="secondary" onPress={() => setConfirmReset(false)} style={{ flex: 1 }} />
          <Btn
            title="다 지우기"
            kind="dark"
            onPress={async () => {
              setConfirmReset(false);
              await resetAll();
              router.replace('/onboarding');
            }}
            style={{ flex: 2 }}
          />
        </View>
      </Sheet>
    </Page>
  );
}

const s = StyleSheet.create({
  pad: { paddingHorizontal: 24 },
  reset: { marginTop: 40, height: 48, justifyContent: 'center', alignSelf: 'center' },
  row: { flexDirection: 'row', gap: 8, marginTop: 22 },
});
