import { GOLD, WALL } from './garlic';

/**
 * 루파의 수조 (v8 → v11 깜짝 선물).
 * 1·3·7·14·30·50·100일째마다 수조에 물건이 하나씩 생기는데, 무엇이 생길지는 미리 안 보여 주고
 * 25가지 중에서 뽑는다 (왕관·안경처럼 루파가 직접 쓰는 것도) (보통·희귀·아주 희귀). 100일째는 늘 '아주 희귀'.
 *
 * 뽑기는 습관 id 를 씨앗으로 한 순수 함수라서 저장하지 않아도 늘 같은 결과가 나오고,
 * '참은 날 합계'만 보고 정해서 '했어'로는 절대 줄지 않는다. 100일 뒤(다음 판)에도 수조는 그대로.
 */
export type TankId =
  | 'pebble'
  | 'bubbler'
  | 'shell'
  | 'moss'
  | 'starfish'
  | 'weed'
  | 'coral'
  | 'fish'
  | 'jelly'
  | 'snail'
  | 'cave'
  | 'chest'
  | 'castle'
  | 'clam'
  | 'duck'
  | 'crown'
  | 'statue'
  | 'ship'
  | 'rjelly'
  | 'flowers'
  | 'bowtie'
  | 'glasses'
  | 'pirate'
  | 'shades'
  | 'necklace';

export type Rarity = 'common' | 'rare' | 'epic';

/** floor: 바닥에 놓임 · swim: 물속을 헤엄침 · float: 물 위에 동동 · wear: 루파가 직접 씀 */
export type TankKind = 'floor' | 'swim' | 'float' | 'wear';

/** 루파가 쓰는 자리. 자리마다 하나씩만 */
export type WearSpot = 'head' | 'eyes' | 'neck';

export type TankThing = {
  id: TankId;
  /** 짧은 이름 */
  name: string;
  rarity: Rarity;
  kind: TankKind;
  /** kind 가 wear 일 때 쓰는 자리 */
  wear?: WearSpot;
  /** 바닥에서 차지하는 크기 (1~4): 큰 것부터 넓은 뒷자리로 */
  size: number;
  /** 축하 시트 제목 */
  head: string;
  /** 축하 시트 한 줄 */
  line: string;
};

export const RARITY: Record<Rarity, { name: string; weight: number }> = {
  common: { name: '보통', weight: 60 },
  rare: { name: '희귀', weight: 32 },
  epic: { name: '아주 희귀', weight: 8 },
};

export const THINGS: readonly TankThing[] = [
  { id: 'pebble', size: 3, name: '조약돌', rarity: 'common', kind: 'floor', head: '알록달록 조약돌이 나왔어요', line: '반들반들한 돌 세 개. 루파가 제일 먼저 굴려 봤어요.' },
  { id: 'bubbler', size: 2, name: '기포돌', rarity: 'common', kind: 'floor', head: '기포돌이 나왔어요', line: '이제 수조에 보글보글 숨이 돌아요.' },
  { id: 'shell', size: 2, name: '부채 조개', rarity: 'common', kind: 'floor', head: '부채 조개가 나왔어요', line: '귀에 대면 바다 소리가 난대요.' },
  { id: 'moss', size: 2, name: '이끼볼', rarity: 'common', kind: 'floor', head: '이끼볼이 굴러왔어요', line: '천천히, 그래도 꾸준히 자라는 친구예요.' },
  { id: 'starfish', size: 2, name: '불가사리', rarity: 'common', kind: 'floor', head: '불가사리가 붙었어요', line: '별 하나가 바닥에 내려앉았어요.' },
  { id: 'weed', size: 2, name: '물풀', rarity: 'common', kind: 'floor', head: '물풀이 자랐어요', line: '살랑살랑, 루파가 숨기 좋은 곳이 생겼어요.' },
  { id: 'coral', size: 2, name: '산호', rarity: 'common', kind: 'floor', head: '산호가 자랐어요', line: '분홍 가지가 수조를 환하게 해 줘요.' },
  { id: 'fish', size: 0, name: '물고기 친구', rarity: 'rare', kind: 'swim', head: '물고기 친구들이 왔어요', line: '둘이 사이좋게 수조를 돌아다녀요.' },
  { id: 'jelly', size: 0, name: '해파리', rarity: 'rare', kind: 'swim', head: '해파리가 생겼어요', line: '둥실둥실, 쏘지 않는 순한 아이예요.' },
  { id: 'snail', size: 3, name: '달팽이', rarity: 'rare', kind: 'floor', head: '달팽이가 이사 왔어요', line: '느려도 끝까지 가는 게 우리랑 닮았어요.' },
  { id: 'cave', size: 4, name: '돌 동굴', rarity: 'rare', kind: 'floor', head: '돌 동굴이 생겼어요', line: '루파가 쉴 곳이 생겼어요.' },
  { id: 'chest', size: 3, name: '보물 상자', rarity: 'rare', kind: 'floor', head: '보물 상자를 찾았어요', line: '안에 뭐가 들었는지는 루파만 알아요.' },
  { id: 'castle', size: 4, name: '작은 성', rarity: 'rare', kind: 'floor', head: '작은 성이 세워졌어요', line: '오늘부터 루파는 이 성의 주인이에요.' },
  { id: 'clam', size: 3, name: '진주 조개', rarity: 'epic', kind: 'floor', head: '커다란 진주 조개가 나왔어요', line: '바다에서도 몇 개 없는 진주예요. 반짝반짝.' },
  { id: 'statue', size: 3, name: '황금 루파상', rarity: 'epic', kind: 'floor', head: '황금 루파상이 세워졌어요', line: '참고 또 참은 루파에게만 주는 상이에요.' },
  { id: 'ship', size: 4, name: '난파선', rarity: 'epic', kind: 'floor', head: '난파선이 내려앉았어요', line: '옛날 옛적 보물선이래요. 오늘부터 루파 거예요.' },
  { id: 'rjelly', size: 0, name: '무지개 해파리', rarity: 'epic', kind: 'swim', head: '무지개 해파리가 나타났어요', line: '일곱 빛깔 다리로 춤을 춰요.' },
  { id: 'duck', size: 0, name: '고무 오리', rarity: 'rare', kind: 'float', head: '고무 오리가 떠 있어요', line: '어디서 왔는지 아무도 몰라요. 꽥.' },
  { id: 'crown', size: 0, name: '금왕관', rarity: 'epic', kind: 'wear', wear: 'head', head: '금왕관을 썼어요', line: '참는 왕 루파, 오늘 왕위에 올랐어요.' },
  { id: 'flowers', size: 0, name: '꽃 화관', rarity: 'common', kind: 'wear', wear: 'head', head: '꽃 화관을 썼어요', line: '루파 머리에 봄이 왔어요.' },
  { id: 'glasses', size: 0, name: '동그란 안경', rarity: 'common', kind: 'wear', wear: 'eyes', head: '동그란 안경을 썼어요', line: '세상이 더 또렷하게 보인대요.' },
  { id: 'bowtie', size: 0, name: '나비넥타이', rarity: 'common', kind: 'wear', wear: 'neck', head: '나비넥타이를 맸어요', line: '오늘부터 루파는 신사예요.' },
  { id: 'pirate', size: 0, name: '해적 모자', rarity: 'rare', kind: 'wear', wear: 'head', head: '해적 모자를 썼어요', line: '이 바다는 이제 루파 선장님 거예요.' },
  { id: 'shades', size: 0, name: '선글라스', rarity: 'rare', kind: 'wear', wear: 'eyes', head: '선글라스를 꼈어요', line: '수조에서 제일 멋진 루파예요.' },
  { id: 'necklace', size: 0, name: '진주 목걸이', rarity: 'rare', kind: 'wear', wear: 'neck', head: '진주 목걸이를 걸었어요', line: '한 알 한 알이 참은 날 같아요.' },
];

export function thingOf(id: TankId): TankThing {
  return THINGS.find((t) => t.id === id)!;
}

export type TankGift = TankThing & {
  /** 생기는 참은 날 */
  day: number;
  /** 수조 바닥 자리 (0~6). 헤엄치거나 떠 있는 건 -1 */
  slot: number;
};

/** 바닥 자리를 좋은 순서로 (Tank.tsx 의 SLOT 과 짝). 맨 앞은 앞줄 가운데(6): 아주 희귀 자리 */
const ROOMY = [6, 4, 3, 2, 5, 1, 0];

/** 문자열 → 32비트 씨앗 (FNV-1a) */
function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** 씨앗으로 늘 같은 순서를 내는 작은 난수 (mulberry32) */
function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 습관의 선물 씨앗. 씨앗이 없던 옛 습관은 받은 선물이 바뀌지 않게 id 그대로 */
export function seedOf(h: { id: string; seed?: string }): string {
  return h.seed ?? h.id;
}

const cache = new Map<string, TankGift[]>();

/** 이 습관(seed)이 100일 동안 받을 선물 7개. 같은 seed 면 늘 같고, 겹치지 않는다 */
export function giftsOf(seed: string): TankGift[] {
  const hit = cache.get(seed);
  if (hit) return hit;
  const r = rng(hash(`tank:${seed}`));
  const left = [...THINGS];
  /** 이미 뭔가 쓴 자리 (머리·눈·목엔 하나씩만) */
  const worn = new Set<WearSpot>();
  const free = (t: TankThing) => !t.wear || !worn.has(t.wear);
  // 100일째 몫의 '아주 희귀'를 먼저 떼어 둔다
  const epics = left.filter((t) => t.rarity === 'epic');
  const last = epics[Math.floor(r() * epics.length)];
  left.splice(left.indexOf(last), 1);
  if (last.wear) worn.add(last.wear);
  const picks: TankThing[] = GOLD.map((day) => {
    if (day === WALL) return last;
    const x = r() * 100;
    // 첫날은 늘 '보통'에서
    const rarity: Rarity = day === 1 || x < RARITY.common.weight ? 'common' : x < RARITY.common.weight + RARITY.rare.weight ? 'rare' : 'epic';
    let pool = left.filter((t) => t.rarity === rarity && free(t));
    if (!pool.length) pool = left.filter(free);
    const pick = pool[Math.floor(r() * pool.length)];
    left.splice(left.indexOf(pick), 1);
    if (pick.wear) worn.add(pick.wear);
    return pick;
  });
  // 자리는 7개를 다 뽑은 뒤 한 번에 정한다: 아주 희귀가 먼저 앞자리, 그다음 큰 물건이 넓은 자리로
  // (나중에 생겨도 자리는 그대로)
  const slots = new Map<TankId, number>();
  picks
    .map((t, i) => ({ t, i }))
    .filter(({ t }) => t.kind === 'floor')
    .sort((a, b) => Number(b.t.rarity === 'epic') - Number(a.t.rarity === 'epic') || b.t.size - a.t.size || a.i - b.i)
    .forEach(({ t }, k) => slots.set(t.id, ROOMY[k]));
  const out: TankGift[] = picks.map((t, i) => ({ ...t, day: GOLD[i], slot: slots.get(t.id) ?? -1 }));
  cache.set(seed, out);
  return out;
}

/** 이날(1~100일째)에 생기는 선물 */
export function tankItemOf(seed: string, cell: number): TankGift | undefined {
  return giftsOf(seed).find((t) => t.day === cell);
}

/** 참은 날 합계로 본 수조 속 물건 (생긴 순서대로). 100일이 넘어도 다 그대로 */
export function tankAt(seed: string, kept: number): TankGift[] {
  return giftsOf(seed).filter((t) => t.day <= Math.max(0, kept));
}

/** 화면 읽기용 수조 설명: "초록 루파의 수조. 불가사리, 꽃 화관" (연 선물만) */
export function tankSays(owner: string, seed: string, kept: number): string {
  const names = tankAt(seed, kept).map((t) => t.name);
  return names.length ? `${owner}의 수조. ${names.join(', ')}` : `${owner}의 수조`;
}

/** 다음 선물까지 (무엇인지는 비밀). 수조가 다 찼으면 null */
export function nextGift(kept: number): { day: number; left: number } | null {
  const day = GOLD.find((d) => d > Math.max(0, kept));
  return day ? { day, left: day - kept } : null;
}
