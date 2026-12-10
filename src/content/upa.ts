import type { HabitStats } from '../core/garlic';
import { isGold } from '../core/garlic';
import type { BuddyId } from '../core/buddy';
import { GROW_DAYS, growthNote, keyPreview, keySoon, nextGrowKey } from '../core/growth';
import type { HabitKind } from '../core/habits';
import type { Phase } from '../ui/Pond';

/** 날짜마다 바뀌지만 하루 안에서는 같은 줄 */
function pick(list: string[], seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return list[Math.abs(h) % list.length];
}

const PENDING = ['오늘도 같이 버텨 보자', '오늘 칸 채우러 가자', '천천히, 하루씩', '오늘도 같이 있을게'];
const KEPT = ['한 칸 더! 고마워', '오늘도 해냈네', '같이 참아서 좋다', '내일도 같이 하자'];

/** 홈 물속에서 우파가 하는 한마디와 그림 (hello: 손 흔들기 · pose: 친구마다 다른 기쁜 포즈) */
export function upaSays(st: HabitStats, kind: HabitKind, phase: Phase): { pose: 'hello' | 'pose'; line: string } {
  if (!st.started) return { pose: 'hello', line: '곧 시작이야. 기다릴게' };
  if (st.todayMark === 'slip') {
    return { pose: 'hello', line: kind === 'alcohol' ? '해장 모드야. 물 많이 마셔' : '괜찮아, 다시 채우자' };
  }
  if (st.comfort && st.pending) return { pose: 'hello', line: '어제는 어제야. 오늘 칸 채워 볼까?' };
  if (st.todayMark === 'kept') {
    if (isGold(st.garlic)) return { pose: 'pose', line: '수조에 선물이 생겼어!' };
    if (phase === 'night') return { pose: 'pose', line: '오늘도 수고했어. 잘 자' };
    return { pose: 'pose', line: pick(KEPT, st.today) };
  }
  if (phase === 'night') return { pose: 'hello', line: '자기 전에 오늘 칸 채우자' };
  if (st.garlic === 0) return { pose: 'hello', line: '안녕! 오늘부터 같이 해 보자' };
  return { pose: 'hello', line: pick(PENDING, st.today) };
}

/**
 * 홈 성장 줄: 오늘 자란 곳(또는 우파 한마디)과 다음 특별한 성장.
 * 했어인 날도 '자란 모습은 그대로'라고만 말한다 (줄어드는 말 없음).
 */
export function growSays(st: HabitStats, kind: HabitKind, buddy: BuddyId, phase: Phase): { title: string; sub: string } {
  const grown = st.garlic >= GROW_DAYS;
  const next = nextGrowKey(st.garlic);
  const sub = next ? `${next}일째엔 ${keyPreview(next, buddy)}` : '첫날 모습과 비교해 보세요';
  if (!st.started) return { title: '곧 시작이야. 기다릴게', sub };
  if (st.todayMark === 'slip') {
    return { title: kind === 'alcohol' ? '해장 모드야. 물 많이 마셔' : '괜찮아, 다시 채우자', sub: '자란 모습은 그대로예요' };
  }
  if (st.todayMark === 'kept') {
    return { title: st.garlic > GROW_DAYS ? pick(KEPT, st.today) : growthNote(st.garlic, buddy), sub };
  }
  if (grown) return { title: phase === 'night' ? '다 자란 우파와 오늘도 같이' : '다 자란 모습으로 오늘도 같이', sub };
  if (next !== null && next - st.garlic === 1) return { title: keySoon(next, buddy), sub: `${next}일째 특별한 성장` };
  if (st.comfort) return { title: '어제는 어제야. 오늘 또 자라 볼까?', sub };
  if (st.garlic === 0) return { title: '첫 칸을 채우면 자라기 시작해요', sub };
  if (phase === 'night') return { title: '자기 전에 참으면 또 자라요', sub };
  return { title: '오늘 참으면 또 자라요', sub };
}
