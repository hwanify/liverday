import AsyncStorage from '@react-native-async-storage/async-storage';
import { isValidKey } from './date';
import { AppData, EMPTY_DATA } from './types';

/** 모든 데이터는 기기 로컬(AsyncStorage, 웹은 localStorage)에만 저장한다. */
const KEY = 'liverday:data:v1';

/** 저장된 값이나 백업 파일이 조금 달라도 앱이 깨지지 않게 다듬는다 */
export function normalize(parsed: Partial<AppData>): AppData {
  const s = parsed.settings;
  const okSettings =
    s && typeof s === 'object' && isValidKey(String(s.startDate)) && Number.isFinite(s.weeklyBottles) && Number.isFinite(s.costPerSession);
  const checkins: AppData['checkins'] = {};
  if (parsed.checkins && typeof parsed.checkins === 'object') {
    for (const [k, c] of Object.entries(parsed.checkins)) {
      if (isValidKey(k) && c && (c.drink === 'none' || c.drink === 'moderate' || c.drink === 'heavy')) checkins[k] = { ...c, date: k };
    }
  }
  return {
    version: 1,
    settings: okSettings ? (s as AppData['settings']) : null,
    checkins,
    urges: Array.isArray(parsed.urges) ? parsed.urges.filter((x): x is string => typeof x === 'string') : [],
    celebrated: Array.isArray(parsed.celebrated) ? parsed.celebrated.filter((x): x is string => typeof x === 'string') : [],
  };
}

export async function loadData(): Promise<AppData> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return EMPTY_DATA;
    return normalize(JSON.parse(raw) as Partial<AppData>);
  } catch {
    return EMPTY_DATA;
  }
}

/** 백업 파일 내용 (사람이 열어봐도 알 수 있게) */
export function toBackup(data: AppData): string {
  return JSON.stringify({ app: 'liverday', exportedAt: new Date().toISOString(), data }, null, 2);
}

/** 백업 파일 읽기. 간쉬는날 파일이 아니거나 설정이 없으면 null */
export function fromBackup(text: string): AppData | null {
  try {
    const j = JSON.parse(text) as { app?: string; data?: Partial<AppData> };
    if (j.app !== 'liverday' || !j.data) return null;
    const d = normalize(j.data);
    return d.settings ? d : null;
  } catch {
    return null;
  }
}

export async function saveData(data: AppData): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(data));
}

export async function clearData(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}
