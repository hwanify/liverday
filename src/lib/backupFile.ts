import * as Clipboard from 'expo-clipboard';

/** 네이티브: 파일 저장 대신 클립보드 복사 (2단계에서 공유 시트로) */
export async function saveBackupFile(_name: string, text: string): Promise<'downloaded' | 'copied' | 'failed'> {
  try {
    await Clipboard.setStringAsync(text);
    return 'copied';
  } catch {
    return 'failed';
  }
}

/** 네이티브는 아직 불러오기 미지원 */
export const canPickBackup = false;
export async function pickBackupText(): Promise<string | null> {
  return null;
}
