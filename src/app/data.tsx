import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { Data } from '../core/model';
import { fromBackup, toBackup } from '../core/storage';
import { canPickBackup, pickBackupText, saveBackupFile } from '../lib/backupFile';
import { todayKey } from '../lib/date';
import { useStore } from '../state/Store';
import { Btn } from '../ui/Button';
import { Page } from '../ui/Page';
import { Sheet } from '../ui/Sheet';
import { T } from '../ui/T';
import { c, r } from '../ui/tokens';

/** 기록 관리: 백업 저장/불러오기, 전체 지우기 (확인은 화면 안 시트로, 웹에서도 동작) */
export default function DataScreen() {
  const { data, stats, replaceAll, resetAll } = useStore();
  const [msg, setMsg] = useState<string | null>(null);
  const [incoming, setIncoming] = useState<Data | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const garlic = data.habits.reduce((n, h) => n + (stats[h.id]?.garlic ?? 0), 0);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/me'));

  async function save() {
    const res = await saveBackupFile(`baegil-lupa-backup-${todayKey()}.json`, toBackup(data));
    setMsg(
      res === 'downloaded'
        ? '백업 파일을 저장했어요. 다운로드 폴더(파일 앱)에서 찾을 수 있어요.'
        : res === 'copied'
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
      setMsg('백일루파(또는 간쉬는날) 백업 파일이 아니에요. 다른 파일을 골라 주세요.');
      return;
    }
    setIncoming(d);
  }

  return (
    <Page onBack={back} title="백업 · 불러오기" bg={c.band}>
      <View style={[s.card, { backgroundColor: c.brandSoft }]}>
        <T v="title3" color={c.brandInk}>
          기록은 이 폰에만 있어요
        </T>
        <T v="callout" color={c.ink2} style={{ marginTop: 6 }}>
          서버로 보내지 않고 회원가입도 없어요. 대신 브라우저 데이터를 지우거나 폰을 바꾸면 기록도 사라져요. 가끔 백업 파일로 저장해 두세요.
        </T>
      </View>

      <View style={s.card}>
        <T v="title3">
          습관 {data.habits.length}개 · 참은 날 {garlic}일
        </T>
        <Btn title="백업 파일로 저장" kind="dark" onPress={save} style={{ marginTop: 16 }} />
        {canPickBackup ? <Btn title="백업 불러오기" kind="secondary" onPress={pick} style={{ marginTop: 8 }} /> : null}
        {msg ? (
          <T v="calloutStrong" color={c.brandInk} style={{ marginTop: 12 }}>
            {msg}
          </T>
        ) : null}
      </View>

      <View style={s.card}>
        <T v="title3">처음부터 다시</T>
        <T v="callout" color={c.ink2} style={{ marginTop: 4 }}>
          습관과 기록을 모두 지우고 첫 화면으로 돌아가요.
        </T>
        <Btn title="모든 기록 지우기" kind="secondary" onPress={() => setConfirmReset(true)} style={{ marginTop: 14 }} />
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
          지운 기록은 되돌릴 수 없어요. 먼저 백업 파일로 저장해 두는 걸 추천해요.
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
  card: { backgroundColor: c.bg, borderRadius: r.lg, marginHorizontal: 16, marginTop: 12, padding: 20 },
  row: { flexDirection: 'row', gap: 8, marginTop: 22 },
});
