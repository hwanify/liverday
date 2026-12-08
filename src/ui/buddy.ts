import type { ImageSourcePropType } from 'react-native';
import type { BuddyId } from '../core/buddy';

/**
 * 우파 친구 그림과 색 (assets/axo, 600×600 투명 PNG · 얼굴 256).
 * body: 몸 색 · deep: 아가미 색(채운 칸·막대) · tint: 카드 바탕 · ink: 글자 (tint 위 5:1 이상)
 * hello: 손 흔들기 · pose: 친구마다 다른 기쁜 포즈
 */
export type Buddy = {
  id: BuddyId;
  name: string;
  body: string;
  deep: string;
  tint: string;
  ink: string;
  hello: ImageSourcePropType;
  pose: ImageSourcePropType;
  face: ImageSourcePropType;
};

export const BUDDY: Record<BuddyId, Buddy> = {
  pink: {
    id: 'pink',
    name: '분홍 우파',
    body: '#FBAABB',
    deep: '#EB727E',
    tint: '#FFF0F3',
    ink: '#B23A57',
    hello: require('../../assets/axo/pink-hello.png'),
    pose: require('../../assets/axo/pink-pose.png'),
    face: require('../../assets/axo/pink-face.png'),
  },
  lavender: {
    id: 'lavender',
    name: '보라 우파',
    body: '#C3B2F3',
    deep: '#9B6FE3',
    tint: '#F3F0FE',
    ink: '#6A48C7',
    hello: require('../../assets/axo/lavender-hello.png'),
    pose: require('../../assets/axo/lavender-pose.png'),
    face: require('../../assets/axo/lavender-face.png'),
  },
  gold: {
    id: 'gold',
    name: '노랑 우파',
    body: '#FCD06C',
    deep: '#F59E3D',
    tint: '#FFF5DA',
    ink: '#8F5400',
    hello: require('../../assets/axo/gold-hello.png'),
    pose: require('../../assets/axo/gold-pose.png'),
    face: require('../../assets/axo/gold-face.png'),
  },
  mint: {
    id: 'mint',
    name: '민트 우파',
    body: '#96DECB',
    deep: '#3FAE9C',
    tint: '#E6F7F1',
    ink: '#17725F',
    hello: require('../../assets/axo/mint-hello.png'),
    pose: require('../../assets/axo/mint-pose.png'),
    face: require('../../assets/axo/mint-face.png'),
  },
};

export const BUDDY_LIST: Buddy[] = [BUDDY.pink, BUDDY.lavender, BUDDY.gold, BUDDY.mint];

/** 여러 친구가 같이 있을 때의 맑은 물색 (어느 친구 색도 아님) */
export const WATER: Buddy = { ...BUDDY.lavender, tint: '#EEF4FF', body: '#BFD3F2', deep: '#93B1E3' };

/** 습관의 친구. 습관이 없으면 분홍 */
export function buddyOf(h: { buddy: BuddyId } | null | undefined): Buddy {
  return BUDDY[h?.buddy ?? 'pink'] ?? BUDDY.pink;
}
