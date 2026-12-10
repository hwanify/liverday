/**
 * 우파의 수조 (v8). 1·3·7·14·30·50·100일째마다 수조에 물건이 하나씩 생긴다.
 * 수조는 저장하지 않는다: '참은 날 합계'만의 순수 함수라서 '했어'로는 절대 줄지 않는다.
 * 100일 뒤(다음 판)에도 수조는 다 채워진 그대로.
 */
export type TankId = 'pebble' | 'bubbler' | 'shell' | 'moss' | 'fish' | 'cave' | 'clam';

export type TankItem = {
  /** 생기는 참은 날 */
  day: number;
  id: TankId;
  /** 짧은 이름 (알약·칸) */
  name: string;
  /** 축하 시트 제목 */
  head: string;
  /** 축하 시트 한 줄 */
  line: string;
};

export const TANK: readonly TankItem[] = [
  { day: 1, id: 'pebble', name: '조약돌', head: '첫 조약돌이 생겼어요', line: '첫날을 채운 기념이에요. 시작이 제일 어려운 거 알죠?' },
  { day: 3, id: 'bubbler', name: '기포돌', head: '기포돌이 생겼어요', line: '이제 수조에 보글보글 숨이 돌아요.' },
  { day: 7, id: 'shell', name: '조개', head: '조개가 생겼어요', line: '한 주를 통째로 해낸 기념이에요.' },
  { day: 14, id: 'moss', name: '이끼볼', head: '이끼볼이 굴러왔어요', line: '두 주 동안 천천히 자란 이끼볼이에요.' },
  { day: 30, id: 'fish', name: '물고기', head: '물고기 친구들이 왔어요', line: '한 달을 채웠더니 친구들이 놀러 왔어요.' },
  { day: 50, id: 'cave', name: '돌 동굴', head: '돌 동굴이 생겼어요', line: '절반을 넘었어요. 우파가 쉴 곳이 생겼어요.' },
  { day: 100, id: 'clam', name: '진주 조개', head: '진주 조개가 생겼어요', line: '100칸을 다 채웠어요. 우리 수조 완성!' },
];

/** 이 칸(1~100)에 생기는 물건 */
export function tankItemOf(cell: number): TankItem | undefined {
  return TANK.find((t) => t.day === cell);
}

/** 참은 날 합계로 본 수조 속 물건 (생긴 순서대로). 100일이 넘어도 다 그대로 */
export function tankAt(kept: number): TankItem[] {
  return TANK.filter((t) => t.day <= Math.max(0, kept));
}

/** 다음에 생길 물건과 남은 날. 수조가 다 찼으면 null */
export function nextTank(kept: number): { item: TankItem; left: number } | null {
  const item = TANK.find((t) => t.day > Math.max(0, kept));
  return item ? { item, left: item.day - kept } : null;
}
