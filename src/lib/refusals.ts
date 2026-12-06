/**
 * 회식·술자리 거절 멘트. 직접 쓴 문장만 (다른 서비스 문구 베끼지 않기).
 * 원칙: 상대를 탓하지 않고, 분위기는 지키고, 나는 빠진다.
 */
export type RefusalGroup = 'seat' | 'second' | 'message';

export const REFUSAL_GROUPS: { id: RefusalGroup; label: string }[] = [
  { id: 'seat', label: '자리에서' },
  { id: 'second', label: '2차 빠지기' },
  { id: 'message', label: '메시지로' },
];

export const REFUSALS: { group: RefusalGroup; when: string; text: string }[] = [
  { group: 'seat', when: '잔을 채워 주려고 할 때', text: '저 오늘은 사이다로 끝까지 달릴게요!' },
  { group: 'seat', when: '왜 안 마시냐고 물을 때', text: '요즘 술 쉬는 중이에요. 대신 건배는 제일 크게 할게요.' },
  { group: 'seat', when: '분위기 띄우고 싶을 때', text: '제 간이 요즘 휴가 중이라서요. 복귀하면 바로 말씀드릴게요.' },
  { group: 'seat', when: '한 잔만 하라고 할 때', text: '내일 아침에 중요한 일이 있어서요. 오늘은 봐주세요.' },
  { group: 'seat', when: '차를 가져왔을 때', text: '오늘 차 가져왔어요. 대리비 아껴서 커피 쏠게요!' },
  { group: 'second', when: '1차 끝날 때', text: '저는 1차까지만 할게요! 다들 조심히 들어가세요.' },
  { group: 'second', when: '붙잡을 때', text: '내일 일찍 나와야 해서요. 오늘 진짜 즐거웠어요!' },
  { group: 'second', when: '늦은 시간에', text: '막차 끊기기 전에 가볼게요. 다음엔 점심 같이 해요!' },
  { group: 'message', when: '회식 공지가 올라왔을 때', text: '저는 1차만 참석할게요! 요즘 술은 쉬는 중이라 음료로 함께할게요.' },
  { group: 'message', when: '친구가 술 마시자고 할 때', text: '나 요즘 술 쉬는 중이라, 술 말고 밥이나 커피 어때?' },
  { group: 'message', when: '이번엔 빠지고 싶을 때', text: '이번엔 빠질게요. 다음 점심은 제가 살게요!' },
  { group: 'message', when: '가까운 사람에게 솔직하게', text: '요즘 술 줄이는 중이야. 옆에서 응원해 주면 진짜 고마울 것 같아.' },
];
