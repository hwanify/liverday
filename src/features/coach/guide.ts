import type { HabitKind } from '../../core/habits';
import { REFUSALS } from '../../lib/refusals';

/**
 * 서버 없이 하는 루파 대화. AI 인 척하지 않고, 고르면 바로 할 수 있는 걸 준다.
 * 화면은 node 이름과 몇 번째인지(n)만 저장하고, 말과 고르기는 늘 여기서 다시 만든다.
 * 의학 주장 없이, 판단하지 않고, 작은 행동 하나씩.
 */
export type NodeId =
  | 'root'
  | 'crave'
  | 'todo'
  | 'did'
  | 'better'
  | 'still'
  | 'why'
  | 'wait'
  | 'slip'
  | 'sPeople'
  | 'sBored'
  | 'sStress'
  | 'sHabit'
  | 'plan'
  | 'party'
  | 'pSeat'
  | 'pSecond'
  | 'pMessage'
  | 'bye'
  | 'later'
  | 'tired'
  | 'write'
  | 'heard'
  | 'rest'
  | 'call'
  | 'praise';

export type GuideCtx = {
  kind: HabitKind;
  name: string;
  /** 참은 날 합계 */
  kept: number;
  streak: number;
  /** 아낀 돈이나 시간 ('5.6만원'). 없으면 null */
  saved: string | null;
  /** 다음 깜짝 선물까지 남은 날. 다 받았으면 null */
  giftIn: number | null;
  /** AI 대화를 켰는지: 적은 말에 진짜로 대답한다 */
  ai?: boolean;
};

export type Act = 'breathe' | 'home' | 'write';
export type Choice = { label: string; to: NodeId; act?: Act };
export type GuideStep = {
  text: string;
  /** 그대로 복사해서 쓰는 말 */
  quote?: string;
  /** 상담 전화 버튼 */
  phones?: boolean;
  choices: Choice[];
};

const NOW: string[] = [
  '찬물 한 잔을 천천히 마셔 봐.',
  '자리에서 일어나서 방을 한 바퀴만 걸어 봐.',
  '좋아하는 노래 한 곡만 끝까지 들어 봐.',
  '창문을 열고 바깥을 1분만 봐.',
  '세수나 양치를 해 봐. 기분이 좀 바뀌어.',
  '친한 사람한테 “뭐 해?” 하고 보내 봐.',
];
/** 습관마다 제일 먼저 권하는 것 */
const NOW_FIRST: Partial<Record<HabitKind, string>> = {
  alcohol: '제일 시원한 탄산수나 사이다를 꺼내 봐. 잔에 따라서!',
  smoking: '껌이나 사탕 하나를 입에 넣어 봐.',
  latenight: '지금 바로 양치해 버리자. 그다음은 이불 속으로.',
  delivery: '배달앱은 닫고, 냉장고부터 한 번 열어 봐.',
  shortform: '폰을 손이 안 닿는 곳에 두고 와 봐. 이 말만 듣고!',
  shopping: '장바구니에만 담아 두고 내일 다시 보자.',
  game: '기지개를 크게 켜고 창밖을 1분만 봐.',
};

export const BREATHE: Choice = { label: '60초 숨 고르기', to: 'wait', act: 'breathe' };
const MORE: Choice = { label: '더 얘기할래', to: 'root' };
const HOME: Choice = { label: '홈으로 갈게', to: 'later', act: 'home' };

export function rootChoices(c: GuideCtx): Choice[] {
  return [
    { label: '지금 너무 당겨', to: 'crave' },
    ...(c.kind === 'alcohol' ? [{ label: '술자리가 생겼어', to: 'party' as const }] : []),
    { label: '못 참았어', to: 'slip' },
    { label: '그냥 지쳤어', to: 'tired' },
    { label: '칭찬해 줘', to: 'praise' },
  ];
}

const at = <X,>(list: X[], n: number): X => list[n % list.length];

/** n: 이 갈래를 몇 번째로 왔는지 (0부터). 올 때마다 다른 말 */
export function guideStep(id: NodeId, c: GuideCtx, n = 0): GuideStep {
  switch (id) {
    case 'root':
      return { text: at(['응, 여기 있어. 무슨 일이야?', '그래, 더 얘기하자. 지금은 어때?'], n), choices: rootChoices(c) };

    case 'crave':
      return {
        text: at(['말해 줘서 고마워. 당기는 마음은 파도 같아서 왔다가 가. 딱 10분만 같이 버텨 보자. 뭐부터 할까?', '또 왔구나, 잘 왔어. 이번에도 10분만 넘겨 보자. 뭐부터 할까?'], n),
        choices: [BREATHE, { label: '지금 할 일 하나만', to: 'todo' }, { label: '내가 얼마나 왔는지', to: 'why' }],
      };
    case 'todo': {
      const first = NOW_FIRST[c.kind];
      return {
        text: `이거 하나만 해 보자.\n${at(first ? [first, ...NOW] : NOW, n)}`,
        choices: [{ label: '해 봤어', to: 'did' }, { label: '다른 거 알려 줘', to: 'todo' }, BREATHE],
      };
    }
    case 'wait':
      return { text: '다녀왔어? 지금은 좀 어때?', choices: [{ label: '나아졌어', to: 'better' }, { label: '아직 당겨', to: 'still' }] };
    case 'did':
      return { text: '잘했어! 방금 한 번 넘긴 거야. 지금은 좀 어때?', choices: [{ label: '나아졌어', to: 'better' }, { label: '아직 당겨', to: 'still' }] };
    case 'better':
      return { text: at(['다행이다. 이런 순간을 하나씩 넘기는 게 참는 거야. 또 당기면 바로 와.', '역시! 오늘도 하나 넘겼네. 나 여기 있을게.'], n), choices: [HOME, MORE] };
    case 'still':
      return {
        text: '괜찮아, 한 번에 안 지나갈 때도 있어. 다음 걸로 가 보자.',
        choices: [{ label: '지금 할 일 하나만', to: 'todo' }, BREATHE, { label: '사람 목소리가 듣고 싶어', to: 'call' }],
      };
    case 'why':
      return {
        text:
          c.kept > 0
            ? [`벌써 ${c.kept}일 참았어.`, c.saved && `그동안 ${c.saved}을 아꼈고, 전부 네가 해낸 거야.`, !c.saved && '전부 네가 해낸 거야.', c.giftIn && `${c.giftIn}일만 더 가면 깜짝 선물도 와.`].filter(Boolean).join(' ')
            : '오늘이 첫날이야. 제일 어려운 날을 지금 지나는 중이고, 오늘만 넘기면 벌써 1일이야.',
        choices: [{ label: '조금 더 버틸래', to: 'better' }, { label: '지금 할 일 하나만', to: 'todo' }, BREATHE],
      };

    case 'slip':
      return {
        text: c.kept > 0 ? `솔직하게 말해 줘서 고마워. 참은 ${c.kept}일은 그대로 있어, 하나도 안 없어져. 어떤 순간이었어?` : '솔직하게 말해 줘서 고마워. 괜찮아, 내일 다시 같이 하면 돼. 어떤 순간이었어?',
        choices: [
          { label: '사람들이랑 있을 때', to: 'sPeople' },
          { label: '혼자 심심할 때', to: 'sBored' },
          { label: '스트레스받았을 때', to: 'sStress' },
          { label: '나도 모르게', to: 'sHabit' },
        ],
      };
    case 'sPeople':
      return plan(c, n, ['다음엔 만나기 전에 먼저 말해 두자. “나 요즘 100일 챌린지 중이야” 한마디면 반은 끝나.', '다음엔 옆 사람 한 명한테만 미리 부탁해 두자. 네 편이 한 명만 있어도 훨씬 쉬워.'], 'sPeople');
    case 'sBored':
      return plan(c, n, ['다음엔 심심해지는 그 시간에 할 걸 하나 정해 두자. 산책 10분이나 샤워처럼 몸을 움직이는 게 좋아.', '다음에 심심해지면 나한테 먼저 와. 할 일 하나씩 골라 줄게.'], 'sBored');
    case 'sStress':
      return plan(c, n, ['많이 힘들었구나. 다음엔 그 전에 60초만 숨을 고르고 정하자. 그래도 늦지 않아.', '속상한 날엔 여기에 먼저 적어 줘. 다 적고 나서 정해도 돼.'], 'sStress');
    case 'sHabit':
      return plan(c, n, ['몸이 외워 둔 길이라 그래. 눈에 보이는 것부터 치워 두자. 안 보이면 한 번은 더 생각하게 돼.', '손이 가던 자리에 다른 걸 놓아두자. 물병이나 껌처럼 작은 거면 돼.'], 'sHabit');
    case 'plan':
      return { text: '좋아, 약속! 다음에 그 순간이 오면 나도 옆에 있을게. 오늘은 푹 쉬어.', choices: [HOME, MORE] };

    case 'party':
      return {
        text: at(['술자리구나. 첫 잔을 사이다로 시작하면 반은 온 거야. 어떤 말이 필요해?', '이번엔 어떤 말을 챙겨 갈까?'], n),
        choices: [{ label: '잔을 권할 때', to: 'pSeat' }, { label: '2차 가자고 할 때', to: 'pSecond' }, { label: '메시지로 미리', to: 'pMessage' }],
      };
    case 'pSeat':
    case 'pSecond':
    case 'pMessage': {
      const g = id === 'pSeat' ? 'seat' : id === 'pSecond' ? 'second' : 'message';
      const r = at(REFUSALS.filter((x) => x.group === g), n);
      return { text: `${r.when}, 이렇게 말해 봐.`, quote: r.text, choices: [{ label: '이걸로 할게', to: 'bye' }, { label: '다른 말도', to: id }, { label: '다른 상황', to: 'party' }] };
    }
    case 'bye':
      return { text: '응, 잘 다녀와. 무슨 일 있으면 바로 와.', choices: [MORE] };

    case 'later':
      return { text: '응, 언제든 또 와.', choices: [MORE] };

    case 'tired':
      return {
        text: '많이 지쳤구나. 여기까지 온 것만으로도 애썼어. 어떻게 하고 싶어?',
        choices: [{ label: '털어놓을래', to: 'write', act: 'write' }, { label: '조금 쉬고 싶어', to: 'rest' }, { label: '많이 힘들어', to: 'call' }],
      };
    case 'write':
      return { text: c.ai ? '응, 아래에 편하게 적어 줘. 읽고 대답할게.' : '응, 아래에 편하게 적어 줘. 나는 대답은 서툴러도 듣는 건 잘해. 적은 말은 이 폰에만 남아.', choices: [] };
    case 'heard':
      return {
        text: at(['그랬구나. 끝까지 잘 들었어. 더 적어도 되고, 아래에서 골라도 돼.', '응, 듣고 있어. 말해 줘서 고마워.', '그런 일이 있었구나. 오늘 진짜 애썼네.'], n),
        choices: [{ label: '지금 너무 당겨', to: 'crave' }, { label: '조금 쉬고 싶어', to: 'rest' }, { label: '칭찬해 줘', to: 'praise' }, { label: '많이 힘들어', to: 'call' }],
      };
    case 'rest':
      return {
        text: at(['오늘은 따뜻한 물로 씻고, 좋아하는 노래 한 곡이면 충분해.', '내일 할 일은 내일의 너한테 맡기고, 오늘은 30분만 일찍 눕자.', '맛있는 거 하나 천천히 먹자. 폰은 잠깐 뒤집어 두고.'], n),
        choices: [{ label: '그럴게', to: 'better' }, { label: '다른 것도', to: 'rest' }],
      };
    case 'call':
      return { text: '혼자 버티지 않아도 돼. 지금 바로 사람 목소리를 들을 수 있는 곳이야. 나도 여기 있을게.', phones: true, choices: [MORE] };

    case 'praise':
      return { text: at(praise(c), n), choices: [{ label: '한 번 더 해 줘', to: 'praise' }, HOME] };
  }
}

function plan(c: GuideCtx, n: number, lines: string[], self: NodeId): GuideStep {
  return { text: at(lines, n), choices: [{ label: '좋아, 그렇게 할게', to: 'plan' }, { label: '다른 방법은?', to: self }] };
}

function praise(c: GuideCtx): string[] {
  const out = [
    c.kept > 0 ? `${c.kept}일이나 참았어! 말로 하면 쉬운데, 하루하루는 진짜 어려운 거잖아. 최고야.` : '시작한 것만으로도 최고야. 마음먹는 게 제일 어려운 거거든.',
    '오늘 여기 들어온 것도 잘한 거야. 까먹지 않고 왔잖아.',
    '너는 네가 생각하는 것보다 훨씬 단단해. 내가 매일 옆에서 봐서 알아.',
  ];
  if (c.saved && c.kept > 0) out.splice(1, 0, `그동안 아낀 게 ${c.saved}이야. 그건 네가 너한테 준 선물이야.`);
  if (c.streak >= 3) out.splice(1, 0, `${c.streak}일 내리 참고 있어. 이 정도면 나보다 끈기가 좋은데?`);
  return out;
}

/** 직접 적은 말 → 갈래. 못 알아들으면 'heard' (아는 척하지 않는다). 위에서부터 먼저 맞는 것 */
const ROUTES: [RegExp, NodeId][] = [
  [/못\s*참겠|못\s*버티/, 'crave'],
  [/못\s*참았|못\s*지켰|실패|무너졌|망했/, 'slip'],
  [/안\s*(마셨|마심|피웠|폈|샀|시켰)|참았|버텼|칭찬|뿌듯/, 'praise'],
  [/(마셔|피워|먹어|봐|사|시켜|해)\s*버렸/, 'slip'],
  [/회식|술자리|2차|술\s*약속/, 'party'],
  [/당겨|당긴|땡겨|땡긴|참기\s*힘|미치겠|(마시|피우|먹|사)고\s*싶/, 'crave'],
  [/지쳤|지쳐|지친|피곤|쉬고\s*싶/, 'tired'],
];
/** 짧게 '마셨어', '피웠어' 라고만 해도 알아듣게 (습관마다 뜻이 분명한 말만) */
const DID: Partial<Record<HabitKind, RegExp>> = { alcohol: /마셨/, smoking: /피웠|폈/ };

export function routeText(text: string, kind: HabitKind): NodeId {
  if (text.length <= 20 && DID[kind]?.test(text) && !/안\s*(마셨|피웠|폈)|커피|물|차|사이다|주스/.test(text)) return 'slip';
  const hit = ROUTES.find(([re]) => re.test(text))?.[1] ?? 'heard';
  return hit === 'party' && kind !== 'alcohol' ? 'heard' : hit;
}
