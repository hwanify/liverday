// 자동 생성: python3 scripts/axo-grow.py — 손으로 고치지 마세요
import type { ImageSourcePropType } from 'react-native';
import type { BuddyId } from '../core/buddy';

/** 600×600 캔버스 좌표. 아가미 가닥은 몸 뒤에, 뿌리(root)를 기준으로 키워요 */
export type Frond = { side: 'l' | 'r'; order: number; of: number; root: [number, number]; tip: [number, number]; img: ImageSourcePropType; soft: ImageSourcePropType; line: ImageSourcePropType; pearl: ImageSourcePropType };
export type GrowArt = { body: ImageSourcePropType; bodyPearl: ImageSourcePropType; halo: ImageSourcePropType; fronds: Frond[]; tail: [number, number] | null; feet: [number, number]; face: [number, number]; top: number; bodyColor: string; deepColor: string };

export const GROW_ART: Record<BuddyId, GrowArt> = {
  pink: {
    body: require('../../assets/axo/grow/pink-body.png'),
    bodyPearl: require('../../assets/axo/grow/pink-body-pearl.png'),
    halo: require('../../assets/axo/grow/pink-halo.png'),
    fronds: [
      { side: 'l', order: 0, of: 3, root: [145.1, 139.6], tip: [71.0, 90.0], img: require('../../assets/axo/grow/pink-g0.png'), soft: require('../../assets/axo/grow/pink-g0s.png'), line: require('../../assets/axo/grow/pink-g0o.png'), pearl: require('../../assets/axo/grow/pink-g0p.png') },
      { side: 'l', order: 1, of: 3, root: [125.5, 198.2], tip: [38.0, 173.0], img: require('../../assets/axo/grow/pink-g1.png'), soft: require('../../assets/axo/grow/pink-g1s.png'), line: require('../../assets/axo/grow/pink-g1o.png'), pearl: require('../../assets/axo/grow/pink-g1p.png') },
      { side: 'l', order: 2, of: 3, root: [131.0, 260.6], tip: [67.0, 273.0], img: require('../../assets/axo/grow/pink-g2.png'), soft: require('../../assets/axo/grow/pink-g2s.png'), line: require('../../assets/axo/grow/pink-g2o.png'), pearl: require('../../assets/axo/grow/pink-g2p.png') },
      { side: 'r', order: 0, of: 3, root: [450.1, 125.8], tip: [516.0, 68.0], img: require('../../assets/axo/grow/pink-g3.png'), soft: require('../../assets/axo/grow/pink-g3s.png'), line: require('../../assets/axo/grow/pink-g3o.png'), pearl: require('../../assets/axo/grow/pink-g3p.png') },
      { side: 'r', order: 1, of: 3, root: [474.9, 181.0], tip: [560.0, 151.0], img: require('../../assets/axo/grow/pink-g4.png'), soft: require('../../assets/axo/grow/pink-g4s.png'), line: require('../../assets/axo/grow/pink-g4o.png'), pearl: require('../../assets/axo/grow/pink-g4p.png') },
      { side: 'r', order: 2, of: 3, root: [471.0, 254.1], tip: [540.0, 241.0], img: require('../../assets/axo/grow/pink-g5.png'), soft: require('../../assets/axo/grow/pink-g5s.png'), line: require('../../assets/axo/grow/pink-g5o.png'), pearl: require('../../assets/axo/grow/pink-g5p.png') },
    ],
    tail: [367.0, 477.0],
    feet: [300.2, 582.0],
    face: [310.8, 220.8],
    top: 58,
    bodyColor: '#FBACBC',
    deepColor: '#EF727C',
  },
  lavender: {
    body: require('../../assets/axo/grow/lavender-body.png'),
    bodyPearl: require('../../assets/axo/grow/lavender-body-pearl.png'),
    halo: require('../../assets/axo/grow/lavender-halo.png'),
    fronds: [
      { side: 'l', order: 0, of: 3, root: [124.3, 195.9], tip: [44.0, 143.0], img: require('../../assets/axo/grow/lavender-g0.png'), soft: require('../../assets/axo/grow/lavender-g0s.png'), line: require('../../assets/axo/grow/lavender-g0o.png'), pearl: require('../../assets/axo/grow/lavender-g0p.png') },
      { side: 'l', order: 1, of: 3, root: [110.8, 242.4], tip: [16.0, 229.0], img: require('../../assets/axo/grow/lavender-g1.png'), soft: require('../../assets/axo/grow/lavender-g1s.png'), line: require('../../assets/axo/grow/lavender-g1o.png'), pearl: require('../../assets/axo/grow/lavender-g1p.png') },
      { side: 'l', order: 2, of: 3, root: [119.6, 292.0], tip: [50.0, 321.0], img: require('../../assets/axo/grow/lavender-g2.png'), soft: require('../../assets/axo/grow/lavender-g2s.png'), line: require('../../assets/axo/grow/lavender-g2o.png'), pearl: require('../../assets/axo/grow/lavender-g2p.png') },
      { side: 'r', order: 0, of: 3, root: [472.8, 195.0], tip: [553.0, 143.0], img: require('../../assets/axo/grow/lavender-g3.png'), soft: require('../../assets/axo/grow/lavender-g3s.png'), line: require('../../assets/axo/grow/lavender-g3o.png'), pearl: require('../../assets/axo/grow/lavender-g3p.png') },
      { side: 'r', order: 1, of: 3, root: [486.1, 243.0], tip: [582.0, 231.0], img: require('../../assets/axo/grow/lavender-g4.png'), soft: require('../../assets/axo/grow/lavender-g4s.png'), line: require('../../assets/axo/grow/lavender-g4o.png'), pearl: require('../../assets/axo/grow/lavender-g4p.png') },
      { side: 'r', order: 2, of: 3, root: [477.0, 292.8], tip: [548.0, 320.0], img: require('../../assets/axo/grow/lavender-g5.png'), soft: require('../../assets/axo/grow/lavender-g5s.png'), line: require('../../assets/axo/grow/lavender-g5o.png'), pearl: require('../../assets/axo/grow/lavender-g5p.png') },
    ],
    tail: [325.0, 490.0],
    feet: [299.3, 583.0],
    face: [299.9, 266.6],
    top: 121,
    bodyColor: '#C5B1F2',
    deepColor: '#986CE3',
  },
  gold: {
    body: require('../../assets/axo/grow/gold-body.png'),
    bodyPearl: require('../../assets/axo/grow/gold-body-pearl.png'),
    halo: require('../../assets/axo/grow/gold-halo.png'),
    fronds: [
      { side: 'l', order: 0, of: 3, root: [158.3, 100.2], tip: [107.0, 29.0], img: require('../../assets/axo/grow/gold-g0.png'), soft: require('../../assets/axo/grow/gold-g0s.png'), line: require('../../assets/axo/grow/gold-g0o.png'), pearl: require('../../assets/axo/grow/gold-g0p.png') },
      { side: 'l', order: 1, of: 3, root: [151.8, 119.0], tip: [66.0, 114.0], img: require('../../assets/axo/grow/gold-g1.png'), soft: require('../../assets/axo/grow/gold-g1s.png'), line: require('../../assets/axo/grow/gold-g1o.png'), pearl: require('../../assets/axo/grow/gold-g1p.png') },
      { side: 'l', order: 2, of: 3, root: [154.1, 186.2], tip: [88.0, 194.0], img: require('../../assets/axo/grow/gold-g2.png'), soft: require('../../assets/axo/grow/gold-g2s.png'), line: require('../../assets/axo/grow/gold-g2o.png'), pearl: require('../../assets/axo/grow/gold-g2p.png') },
      { side: 'r', order: 0, of: 3, root: [434.5, 96.7], tip: [490.0, 29.0], img: require('../../assets/axo/grow/gold-g3.png'), soft: require('../../assets/axo/grow/gold-g3s.png'), line: require('../../assets/axo/grow/gold-g3o.png'), pearl: require('../../assets/axo/grow/gold-g3p.png') },
      { side: 'r', order: 1, of: 3, root: [444.7, 115.6], tip: [531.0, 121.0], img: require('../../assets/axo/grow/gold-g4.png'), soft: require('../../assets/axo/grow/gold-g4s.png'), line: require('../../assets/axo/grow/gold-g4o.png'), pearl: require('../../assets/axo/grow/gold-g4p.png') },
      { side: 'r', order: 2, of: 3, root: [439.1, 196.5], tip: [509.0, 192.0], img: require('../../assets/axo/grow/gold-g5.png'), soft: require('../../assets/axo/grow/gold-g5s.png'), line: require('../../assets/axo/grow/gold-g5o.png'), pearl: require('../../assets/axo/grow/gold-g5p.png') },
    ],
    tail: null,
    feet: [370.5, 584.0],
    face: [298.8, 158.0],
    top: 25,
    bodyColor: '#FDD06E',
    deepColor: '#FDA54D',
  },
  mint: {
    body: require('../../assets/axo/grow/mint-body.png'),
    bodyPearl: require('../../assets/axo/grow/mint-body-pearl.png'),
    halo: require('../../assets/axo/grow/mint-halo.png'),
    fronds: [
      { side: 'l', order: 0, of: 3, root: [118.0, 192.9], tip: [65.0, 120.0], img: require('../../assets/axo/grow/mint-g0.png'), soft: require('../../assets/axo/grow/mint-g0s.png'), line: require('../../assets/axo/grow/mint-g0o.png'), pearl: require('../../assets/axo/grow/mint-g0p.png') },
      { side: 'l', order: 1, of: 3, root: [112.4, 220.9], tip: [23.0, 215.0], img: require('../../assets/axo/grow/mint-g1.png'), soft: require('../../assets/axo/grow/mint-g1s.png'), line: require('../../assets/axo/grow/mint-g1o.png'), pearl: require('../../assets/axo/grow/mint-g1p.png') },
      { side: 'l', order: 2, of: 3, root: [119.5, 300.0], tip: [50.0, 308.0], img: require('../../assets/axo/grow/mint-g2.png'), soft: require('../../assets/axo/grow/mint-g2s.png'), line: require('../../assets/axo/grow/mint-g2o.png'), pearl: require('../../assets/axo/grow/mint-g2p.png') },
      { side: 'r', order: 0, of: 3, root: [477.8, 179.6], tip: [538.0, 123.0], img: require('../../assets/axo/grow/mint-g3.png'), soft: require('../../assets/axo/grow/mint-g3s.png'), line: require('../../assets/axo/grow/mint-g3o.png'), pearl: require('../../assets/axo/grow/mint-g3p.png') },
      { side: 'r', order: 1, of: 3, root: [490.3, 239.2], tip: [575.0, 209.0], img: require('../../assets/axo/grow/mint-g4.png'), soft: require('../../assets/axo/grow/mint-g4s.png'), line: require('../../assets/axo/grow/mint-g4o.png'), pearl: require('../../assets/axo/grow/mint-g4p.png') },
      { side: 'r', order: 2, of: 3, root: [479.9, 300.2], tip: [549.0, 309.0], img: require('../../assets/axo/grow/mint-g5.png'), soft: require('../../assets/axo/grow/mint-g5s.png'), line: require('../../assets/axo/grow/mint-g5o.png'), pearl: require('../../assets/axo/grow/mint-g5p.png') },
    ],
    tail: [336.0, 475.0],
    feet: [298.9, 577.0],
    face: [302.4, 266.3],
    top: 71,
    bodyColor: '#97DDCA',
    deepColor: '#42ADA1',
  },
};
