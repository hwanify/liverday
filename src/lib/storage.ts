import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppData, EMPTY_DATA } from './types';

/** 모든 데이터는 기기 로컬(AsyncStorage, 웹은 localStorage)에만 저장한다. */
const KEY = 'liverday:data:v1';

export async function loadData(): Promise<AppData> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return EMPTY_DATA;
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return {
      version: 1,
      settings: parsed.settings ?? null,
      checkins: parsed.checkins ?? {},
      urges: Array.isArray(parsed.urges) ? parsed.urges : [],
      celebrated: Array.isArray(parsed.celebrated) ? parsed.celebrated.filter((x): x is string => typeof x === 'string') : [],
    };
  } catch {
    return EMPTY_DATA;
  }
}

export async function saveData(data: AppData): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(data));
}

export async function clearData(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}
