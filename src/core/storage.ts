import AsyncStorage from '@react-native-async-storage/async-storage';
import { isValidKey } from '../lib/date';
import { BUDDY_IDS, isBuddyId, mintFirst } from './buddy';
import { KINDS, NAME_MAX } from './habits';
import { migrateV1, V1 } from './migrate';
import type { Data, DayLog, Habit } from './model';
import { EMPTY } from './model';

/** 모든 기록은 기기 안(AsyncStorage, 웹은 localStorage)에만 둔다 */
export const KEY = 'liverday:data:v2';
/** 옛 '간쉬는날' 기록. 옮긴 뒤에도 지우지 않는다 (되돌릴 수 있게) */
export const V1_KEY = 'liverday:data:v1';
/** 메인 캐릭터를 초록으로 바꾸면서 한 번만 하는 일을 했는지 */
const MINT_KEY = 'liverday:main-mint';

const strings = (x: unknown, max: number) =>
  Array.isArray(x) ? x.filter((v): v is string => typeof v === 'string').slice(-max) : [];

function okHabit(h: unknown): h is Habit {
  if (!h || typeof h !== 'object') return false;
  const o = h as Record<string, unknown>;
  return (
    typeof o.id === 'string' &&
    o.id.length > 0 &&
    typeof o.kind === 'string' &&
    (KINDS as string[]).includes(o.kind) &&
    typeof o.name === 'string' &&
    o.name.trim().length > 0 &&
    typeof o.startDate === 'string' &&
    isValidKey(o.startDate) &&
    Number.isFinite(o.perDay) &&
    Number.isFinite(o.minutes)
  );
}

function okLog(l: unknown): l is DayLog {
  if (!l || typeof l !== 'object') return false;
  const m = (l as DayLog).mark;
  return m === 'kept' || m === 'slip';
}

/** 저장된 값이나 백업 파일이 조금 달라도 앱이 깨지지 않게 다듬는다 */
export function normalize(raw: Partial<Data>): Data {
  const habits: Habit[] = [];
  const ids = new Set<string>();
  for (const h of Array.isArray(raw.habits) ? raw.habits : []) {
    if (!okHabit(h) || ids.has(h.id)) continue;
    ids.add(h.id);
    habits.push({
      id: h.id,
      kind: h.kind,
      name: h.name.trim().slice(0, NAME_MAX),
      startDate: h.startDate,
      perDay: Math.max(0, Math.round(h.perDay)),
      minutes: Math.max(0, Math.round(h.minutes)),
      // 친구가 없던 옛 기록은 만든 순서대로 (BUDDY_IDS)
      buddy: isBuddyId(h.buddy) ? h.buddy : BUDDY_IDS[habits.length % BUDDY_IDS.length],
      archived: h.archived === true,
      createdAt: typeof h.createdAt === 'string' ? h.createdAt : new Date(0).toISOString(),
      ...(typeof h.seed === 'string' && h.seed ? { seed: h.seed.slice(0, 40) } : null),
    });
  }
  const logs: Data['logs'] = {};
  const rawLogs = raw.logs && typeof raw.logs === 'object' ? raw.logs : {};
  for (const id of ids) {
    const days = (rawLogs as Data['logs'])[id];
    const out: Record<string, DayLog> = {};
    if (days && typeof days === 'object') {
      for (const [date, l] of Object.entries(days)) if (isValidKey(date) && okLog(l)) out[date] = l;
    }
    logs[id] = out;
  }
  const live = habits.filter((h) => !h.archived);
  const active = typeof raw.active === 'string' && live.some((h) => h.id === raw.active) ? raw.active : (live[0]?.id ?? null);
  const seen: Data['seen'] = {};
  if (raw.seen && typeof raw.seen === 'object') {
    for (const [id, n] of Object.entries(raw.seen)) if (ids.has(id) && Number.isFinite(n)) seen[id] = Math.max(0, Number(n));
  }
  return {
    version: 2,
    habits,
    logs,
    active,
    seen,
    celebrated: strings(raw.celebrated, 2000),
    urges: strings(raw.urges, 500),
  };
}

/** 메인이 초록으로 바뀌기 전 기록만 한 번: 분홍이 맡던 자리를 초록에게. 바꾼 표시와 기록을 한꺼번에 저장한다 */
async function moveToMint(raw: Partial<Data>): Promise<Data> {
  if (await AsyncStorage.getItem(MINT_KEY)) return normalize(raw);
  const next = normalize(Array.isArray(raw.habits) ? { ...raw, habits: mintFirst(raw.habits) } : raw);
  await AsyncStorage.multiSet([
    [KEY, JSON.stringify(next)],
    [MINT_KEY, '1'],
  ]);
  return next;
}

export async function loadData(): Promise<Data> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) return await moveToMint(JSON.parse(raw) as Partial<Data>);
    // 여기부터는 처음부터 초록이 메인 → 다음에 열 때 바꾸지 않게 표시
    await AsyncStorage.setItem(MINT_KEY, '1');
    // 처음 열었을 때: 옛 기록이 있으면 '술' 습관으로 옮긴다
    const old = await AsyncStorage.getItem(V1_KEY);
    if (old) {
      const moved = migrateV1(JSON.parse(old) as V1);
      if (moved.habits.length) {
        await AsyncStorage.setItem(KEY, JSON.stringify(moved));
        return moved;
      }
    }
    return EMPTY;
  } catch {
    return EMPTY;
  }
}

export async function saveData(data: Data): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(data));
}

export async function clearData(): Promise<void> {
  await AsyncStorage.multiRemove([KEY, V1_KEY]);
}

/** 백업 파일 내용 (사람이 열어 봐도 알 수 있게) */
export function toBackup(data: Data): string {
  return JSON.stringify({ app: 'baekilgom', version: 2, exportedAt: new Date().toISOString(), data }, null, 2);
}

/** 백업 파일 읽기. 옛 간쉬는날 파일도 받아서 옮긴다. 습관이 하나도 없으면 null */
export function fromBackup(text: string): Data | null {
  try {
    const j = JSON.parse(text) as { app?: string; data?: unknown };
    if (!j.data || typeof j.data !== 'object') return null;
    let d: Data | null = null;
    if (j.app === 'baekilgom') d = normalize(j.data as Partial<Data>);
    else if (j.app === 'liverday') d = migrateV1(j.data as V1);
    return d && d.habits.length ? d : null;
  } catch {
    return null;
  }
}
