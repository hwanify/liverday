import { isGold } from './garlic';
import type { Rarity } from './tank';

/**
 * 오늘의 손님 (v12). 선물 날이 아닌 '참은 날'마다 바다 친구가 하나씩 루파 수조에 놀러 온다.
 * 오늘 참았다고 누르면 들어와서 그날 하루 놀다 간다. 누가 올지는 미리 안 보여 준다.
 *
 * 선물처럼 습관 씨앗(seed)과 '참은 날 합계'만으로 정하는 순수 함수라 저장하는 값이 없고,
 * '했어'로 다녀간 손님이 사라지거나 순서가 밀리지 않는다. 100일이 지나도 계속 온다.
 */
export type GuestId =
  | 'turtle'
  | 'seahorse'
  | 'octopus'
  | 'puffer'
  | 'ray'
  | 'shrimp'
  | 'squid'
  | 'angel'
  | 'penguin'
  | 'otter'
  | 'frog'
  | 'sub'
  | 'whale'
  | 'narwhal';

export type Guest = {
  id: GuestId;
  name: string;
  /** 이름 + 이/가 */
  ga: string;
  rarity: Rarity;
  /** 처음 온 날 한 줄 + 다시 올 때마다 돌아가는 네 줄. 손님 책에서 나중에도 보니까 '오늘'은 안 쓴다 */
  lines: readonly string[];
};

export const GUESTS: readonly Guest[] = [
  {
    id: 'turtle',
    name: '거북이',
    ga: '거북이가',
    rarity: 'common',
    lines: [
      '제일 느린데, 제일 멀리서 왔대요.',
      '이번에도 서두르지 않고 왔어요.',
      '이제 오는 길을 다 외웠대요.',
      '오다가 두 번 쉬었대요. 그래도 왔잖아요.',
      '등껍질에 써 왔어요. 루파 친구라고요.',
    ],
  },
  {
    id: 'seahorse',
    name: '해마',
    ga: '해마가',
    rarity: 'common',
    lines: [
      '꼬리로 물풀을 꼭 잡고 인사했어요.',
      '꼬리 인사를 두 번이나 했어요.',
      '루파랑 누가 더 가만히 떠 있나 내기했어요.',
      '물방울을 타고 둥실 올라갔다 내려왔어요.',
      '조금 졸렸나 봐요. 루파 옆에서 쉬었어요.',
    ],
  },
  {
    id: 'octopus',
    name: '문어',
    ga: '문어가',
    rarity: 'common',
    lines: [
      '여덟 팔로 박수를 쳐 줬어요.',
      '하이파이브를 여덟 번이나 했어요.',
      '안아 주는 걸 제일 잘한대요. 팔이 여덟 개니까요.',
      '숨바꼭질을 했는데 다리가 다 보였어요.',
      '팔짱을 네 번 꼈어요. 멋있어 보이고 싶었대요.',
    ],
  },
  {
    id: 'puffer',
    name: '복어',
    ga: '복어가',
    rarity: 'common',
    lines: [
      '깜짝 놀라 빵빵해졌다가 금방 웃었어요.',
      '이번엔 조금만 부풀었어요. 이제 안 무섭대요.',
      '빵빵한 배를 만져 보게 해 줬어요.',
      '루파가 풍선인 줄 알고 안아 봤어요.',
      '볼에 바람을 넣고 누가 더 큰지 쟀어요.',
    ],
  },
  {
    id: 'ray',
    name: '가오리',
    ga: '가오리가',
    rarity: 'common',
    lines: [
      '넓은 날개로 시원한 물결을 보내 줬어요.',
      '루파를 등에 태워 줬어요.',
      '수조를 천천히 한 바퀴 돌고 쉬었어요.',
      '이불처럼 펼쳐져서 낮잠을 잤어요.',
      '날갯짓을 가르쳐 줬어요. 루파는 아가미로 했어요.',
    ],
  },
  {
    id: 'shrimp',
    name: '새우',
    ga: '새우가',
    rarity: 'common',
    lines: [
      '등은 굽었어도 마음은 곧대요.',
      '이번엔 뒤로 헤엄쳐서 왔어요.',
      '톡톡 튀는 춤을 보여 줬어요.',
      '수염이 멋지다고 했더니 더 빨개졌어요.',
      '발이 몇 개인지 세다가 둘 다 웃어 버렸어요.',
    ],
  },
  {
    id: 'squid',
    name: '오징어',
    ga: '오징어가',
    rarity: 'common',
    lines: [
      '부끄러워서 먹물을 조금 뿜었어요.',
      '이번엔 먹물 없이 인사했어요.',
      "먹물로 '잘했어'라고 써 줬어요.",
      '머리가 뾰족해서 어디서든 잘 보여요.',
      '다리로 리본 묶는 걸 보여 줬어요.',
    ],
  },
  {
    id: 'angel',
    name: '열대어',
    ga: '열대어가',
    rarity: 'common',
    lines: [
      '제일 아끼는 줄무늬 옷을 입고 왔대요.',
      '이번에도 같은 옷이에요. 한 벌뿐이래요.',
      '줄무늬가 몇 개인지 같이 세어 봤어요.',
      '루파한테도 줄무늬가 어울릴 거래요.',
      '제일 자신 있는 옆모습을 보여 줬어요.',
    ],
  },
  {
    id: 'penguin',
    name: '펭귄',
    ga: '펭귄이',
    rarity: 'rare',
    lines: [
      '남극에서 헤엄쳐 왔대요. 정말 멀리서요.',
      '목도리를 자랑했어요. 직접 떴대요.',
      '뒤뚱뒤뚱 걷는 법을 알려 줬어요.',
      '물속에서는 엄청 빠르대요. 땅에서는 비밀이고요.',
      '추운 데서 왔는데 마음은 따뜻해요.',
    ],
  },
  {
    id: 'otter',
    name: '수달',
    ga: '수달이',
    rarity: 'rare',
    lines: [
      '제일 아끼는 조개를 보여 줬어요.',
      '떠내려가지 말자고 루파 손을 꼭 잡았어요.',
      '둘이 나란히 누워서 쉬었어요.',
      '둥둥 떠서 하늘 보는 법을 알려 줬어요.',
      '간식을 딱 반으로 나눠 줬어요.',
    ],
  },
  {
    id: 'frog',
    name: '개구리',
    ga: '개구리가',
    rarity: 'rare',
    lines: [
      '연못인 줄 알고 들어왔대요. 온 김에 놀다 가요.',
      '이번엔 길을 잃은 게 아니라 놀러 온 거래요.',
      '튜브가 있어야 마음이 놓인대요.',
      '폴짝 뛰려다가 물속인 걸 깨달았어요.',
      '노래를 불러 줬어요. 개굴, 하고 한 번만요.',
    ],
  },
  {
    id: 'sub',
    name: '잠수함',
    ga: '잠수함이',
    rarity: 'rare',
    lines: [
      '작은 창문으로 누가 손을 흔들었어요.',
      '창문이 반짝반짝, 인사했어요.',
      '안에 누가 탔는지는 아직 비밀이래요.',
      '창문 세 개에 불을 다 켜고 왔어요.',
      '바닷속에서 제일 조용한 길을 알려 줬어요.',
    ],
  },
  {
    id: 'whale',
    name: '고래',
    ga: '고래가',
    rarity: 'epic',
    lines: [
      '몸을 잔뜩 웅크리고 겨우 들어왔어요.',
      '물을 푸우, 하고 시원하게 뿜어 줬어요.',
      '바다에서 제일 큰 목소리로 칭찬해 줬어요.',
      '꼬리만 넣어 본다더니 다 들어왔어요.',
      '노래를 불러 줬어요. 온 바다가 들었대요.',
    ],
  },
  {
    id: 'narwhal',
    name: '외뿔고래',
    ga: '외뿔고래가',
    rarity: 'epic',
    lines: [
      '뿔로 물방울을 콕콕 터뜨려 줬어요.',
      '뿔에 별을 걸고 왔어요.',
      '소원을 하나 빌어도 된대요.',
      '뿔이 무거울 땐 루파가 받쳐 줬어요.',
      '뿔에 걸린 별은 참은 날에만 보인대요.',
    ],
  },
];

/** 한 번 만난 뒤 다시 올 확률 (한 명당) */
const WEIGHT: Record<Rarity, number> = { common: 10, rare: 5, epic: 2.5 };

/** 손님이 얼마나 드문가 (보통은 표시 안 함) */
export const GUEST_RARITY: Partial<Record<Rarity, string>> = { rare: '가끔 오는 손님', epic: '아주 드문 손님' };

/** 이만큼은 같은 손님이 연달아 안 온다 */
const APART = 3;

/** 새 얼굴이 처음 오는 날: 처음엔 거의 날마다, 갈수록 띄엄띄엄. 100일 가까이까지 새 손님이 남아 있게 */
const NEW_DAYS = [2, 4, 5, 6, 8, 10, 13, 17, 22, 28, 36, 46, 59, 75];

/** 이만큼 만나면 단골 */
export const REGULAR = 5;

function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** n일째 뽑기 값 0~1. 날마다 따로라서 하루만 알아도 된다 */
function draw(seed: string, n: number, salt: string): number {
  let t = (hash(`guest:${seed}:${n}:${salt}`) + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), 1 | t);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

type Plan = { order: Guest[]; days: number[]; list: (Guest | null)[] };
const cache = new Map<string, Plan>();

/** 습관마다 다른 '처음 만나는 순서'와 날 */
function planOf(seed: string): Plan {
  const hit = cache.get(seed);
  if (hit) return hit;
  const mix = (list: Guest[], salt: string) => [...list].map((g, i) => ({ g, k: draw(seed, i, salt) })).sort((a, b) => a.k - b.k).map((x) => x.g);
  const common = mix(GUESTS.filter((g) => g.rarity === 'common'), 'c');
  const rare = mix(GUESTS.filter((g) => g.rarity === 'rare'), 'r');
  const epic = mix(GUESTS.filter((g) => g.rarity === 'epic'), 'e');
  // 처음 네 명은 자주 오는 친구, 고래 하나는 중간쯤, 하나는 맨 끝 쪽에
  const middle = mix([...common.slice(4), ...rare.slice(0, 2)], 'm');
  const late = mix([...rare.slice(2), epic[1]], 'l');
  const order = [...common.slice(0, 4), ...middle.slice(0, 4), epic[0], ...middle.slice(4), ...late];
  const days: number[] = [];
  NEW_DAYS.forEach((d, i) => {
    // 뒤로 갈수록 하루이틀씩 다르게. 선물 날은 피한다
    let day = i < 4 ? d : d + Math.floor(draw(seed, d, 'day') * Math.max(1, d * 0.18));
    while (isGold(day) || day <= (days[i - 1] ?? 0)) day++;
    days.push(day);
  });
  const plan: Plan = { order, days, list: [] };
  cache.set(seed, plan);
  return plan;
}

/** 참은 1일째부터 n일째까지 온 손님 (선물 날은 null) */
function upTo(seed: string, n: number): (Guest | null)[] {
  const { order, days, list } = planOf(seed);
  for (let d = list.length + 1; d <= n; d++) {
    if (isGold(d)) {
      list.push(null);
      continue;
    }
    const first = days.indexOf(d);
    if (first >= 0) {
      list.push(order[first]);
      continue;
    }
    // 만난 적 있는 친구 중에서 한 명. 자주 오는 친구가 더 자주
    const recent = new Set(list.flatMap((g) => (g ? [g.id] : [])).slice(-APART));
    const met = order.slice(0, days.filter((x) => x < d).length);
    const pool = met.filter((g) => !recent.has(g.id));
    const from = pool.length ? pool : met;
    let x = draw(seed, d, 'pick') * from.reduce((a, g) => a + WEIGHT[g.rarity], 0);
    list.push(from.find((g) => (x -= WEIGHT[g.rarity]) < 0) ?? from[from.length - 1]);
  }
  return list;
}

/** 참은 n일째에 오는 손님. 선물 날이면 null */
export function guestOn(seed: string, n: number): Guest | null {
  return n >= 1 ? upTo(seed, n)[n - 1] : null;
}

export type Met = { guest: Guest; times: number; first: number; last: number };

/** 참은 날 합계가 kept 일 때까지 다녀간 손님들 (먼저 온 순서) */
export function metGuests(seed: string, kept: number): Met[] {
  const out = new Map<GuestId, Met>();
  upTo(seed, Math.max(0, kept))
    .slice(0, Math.max(0, kept))
    .forEach((g, i) => {
      if (!g) return;
      const m = out.get(g.id);
      if (m) {
        m.times++;
        m.last = i + 1;
      } else out.set(g.id, { guest: g, times: 1, first: i + 1, last: i + 1 });
    });
  return [...out.values()];
}

/** times 번째 만났을 때의 한 줄 */
export function guestLine(g: Guest, times: number): string {
  return times <= 1 ? g.lines[0] : g.lines[1 + ((times - 2) % (g.lines.length - 1))];
}

/** 수조 밖에서 부르는 말 (참은 날 수마다 돌아가며) */
const KNOCKS = ['똑똑!', '누구게?', '놀러 왔어!', '들어가도 돼?'];
export function knockLine(n: number): string {
  return KNOCKS[Math.max(0, n) % KNOCKS.length];
}
