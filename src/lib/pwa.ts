/** 네이티브 앱에는 '홈 화면에 추가'가 필요 없다 */
export type InstallState = { standalone: boolean; platform: 'ios' | 'android' | 'other'; canPrompt: boolean };

export function useInstall(): InstallState {
  return { standalone: true, platform: 'other', canPrompt: false };
}

export async function promptInstall(): Promise<boolean> {
  return false;
}
