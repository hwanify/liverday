import * as Clipboard from 'expo-clipboard';

/**
 * 폰 앱: 파일 대신 복사·붙여넣기로 백업한다.
 * 파일 고르기는 새 라이브러리(새 빌드)가 필요해서, 지금 빌드에 든 클립보드만으로 저장과 불러오기를 둘 다 되게 했다.
 */
export const backupBy: 'file' | 'copy' = 'copy';

export async function saveBackupFile(_name: string, text: string): Promise<'downloaded' | 'copied' | 'failed'> {
  try {
    await Clipboard.setStringAsync(text);
    return 'copied';
  } catch {
    return 'failed';
  }
}

export const canPickBackup = true;
/** 복사해 둔 백업을 읽는다. 못 읽었으면(붙여넣기 허용 안 함 등) 빈 글 */
export async function pickBackupText(): Promise<string | null> {
  try {
    return (await Clipboard.getStringAsync()) ?? '';
  } catch {
    return '';
  }
}
