import { useEffect, useId, useRef } from 'react';
import { Animated, Easing, Image, Platform, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { TankGift, tankAt, TankId } from '../core/tank';
import type { Buddy } from './buddy';
import { mix, Phase } from './Pond';
import { T } from './T';
import { night as N } from './tokens';

const native = Platform.OS !== 'web';

/**
 * 루파의 수조 물건 (v8 → v11 깜짝 선물 25가지, 루파가 쓰는 것 포함). 직접 그린 SVG, 그림자·그라데이션 없이 면 몇 장으로.
 * 색은 친구 색과 섞어서 수조마다 조금씩 다르고, 밤에는 물빛으로 가라앉는다.
 */
type Pal = ReturnType<typeof palette>;
function palette(b: Buddy, dark: boolean) {
  const t = (col: string, k = 0.42) => (dark ? mix(col, N.bottom, k) : col);
  const rock = mix(b.tint, '#8E8AA4', 0.46);
  return {
    rock: t(rock),
    rockLight: t(mix(rock, '#FFFFFF', 0.38)),
    rockDeep: t(mix(rock, '#4E4A66', 0.34)),
    hole: dark ? '#1A1C3A' : mix(b.tint, '#4A4566', 0.5),
    accent: t(mix(b.body, '#FFFFFF', 0.12)),
    moss: t('#8CC293'),
    mossDeep: t('#6AA676'),
    mossLight: t('#BFE3BE'),
    shell: t('#FFE6DA', 0.3),
    shellLine: t('#F2B9A2', 0.3),
    clam: t('#DDD2F3', 0.3),
    clamDeep: t('#B9A6DF', 0.3),
    pearl: '#FFFFFF',
    pearlShade: '#E9E1F7',
    fishA: t('#FFB283', 0.25),
    fishB: t('#8CC6F2', 0.25),
    star: t('#FFA97E', 0.3),
    starLight: t('#FFD3B8', 0.3),
    weed: t('#7DBE8A'),
    weedLight: t('#A9D9A6'),
    coral: t('#FF9C94', 0.3),
    coralLight: t('#FFC9C2', 0.3),
    snailShell: t('#F4C27A', 0.3),
    snailLine: t('#D9964A', 0.3),
    snailBody: t('#D6CDE6', 0.3),
    wood: t('#C99366', 0.3),
    woodDeep: t('#A8744C', 0.3),
    gold: t('#FFCF5C', 0.2),
    goldDeep: t('#EBAA3A', 0.2),
    gemA: '#8CC6F2',
    gemB: '#FF8FA3',
    jelly: t('#F1C4EE', 0.2),
    jellyDeep: t('#D9A0D6', 0.2),
    duck: t('#FFD84D', 0.2),
    duckDeep: t('#EFB82C', 0.2),
    beak: t('#FF9A4D', 0.2),
    eye: dark ? '#1A1C3A' : '#3D3A4F',
    glint: dark ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.55)',
    bubble: dark ? 'rgba(255,255,255,0.45)' : '#FFFFFF',
  };
}

/** 별 모양 (뾰족 n개) */
export function starPath(cx: number, cy: number, R: number, r: number, n = 5) {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI / n) * i - Math.PI / 2;
    const rr = i % 2 ? r : R;
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(2)} ${(cy + Math.sin(a) * rr).toFixed(2)}`);
  }
  return `M${pts.join('L')}Z`;
}

/** 물건 하나: 바닥 가운데가 (0,0), 위가 -y. box = [왼, 위, 폭, 높이] */
export const BOX: Record<TankId, [number, number, number, number]> = {
  pebble: [-22, -16, 44, 17],
  bubbler: [-14, -34, 28, 35],
  shell: [-18, -23, 36, 24],
  moss: [-14, -25, 28, 26],
  starfish: [-14, -26, 28, 27],
  weed: [-13, -41, 26, 42],
  coral: [-16, -35, 32, 36],
  fish: [-13, -7, 26, 14],
  jelly: [-12, -13, 24, 30],
  snail: [-19, -24, 35, 25],
  cave: [-37, -40, 74, 41],
  chest: [-17, -30, 34, 31],
  castle: [-20, -43, 41, 44],
  clam: [-23, -38, 46, 39],
  duck: [-15, -24, 32, 26],
  crown: [-17, -26, 34, 27],
  statue: [-20, -46, 40, 46],
  ship: [-35, -56, 70, 58],
  rjelly: [-15, -15, 30, 37],
  // 루파가 쓰는 것: (0,0) 이 머리 꼭대기(머리)·두 눈 가운데(눈)·목(목)
  flowers: [-37, -21, 74, 23],
  pirate: [-37, -31, 74, 32],
  glasses: [-37, -16, 74, 32],
  shades: [-37, -12, 74, 24],
  bowtie: [-18, -3, 36, 20],
  necklace: [-33, -3, 66, 18],
};

function ItemArt({ id, p }: { id: TankId; p: Pal }) {
  switch (id) {
    case 'pebble':
      return (
        <G>
          <Ellipse cx={-9} cy={-6.5} rx={11} ry={7} fill={p.rock} />
          <Ellipse cx={-12} cy={-9.5} rx={4.5} ry={2} fill={p.glint} />
          <Ellipse cx={9} cy={-5} rx={9} ry={5.5} fill={p.rockLight} />
          <Ellipse cx={1} cy={-3.4} rx={5.6} ry={3.6} fill={p.accent} />
          <Ellipse cx={0} cy={-4.6} rx={2.2} ry={1} fill={p.glint} />
        </G>
      );
    case 'bubbler':
      return (
        <G>
          <Ellipse cx={0} cy={-6} rx={12.5} ry={6.5} fill={p.rock} />
          <Ellipse cx={-4} cy={-9} rx={5} ry={1.8} fill={p.glint} />
          <Ellipse cx={1} cy={-11.4} rx={2.6} ry={1} fill={p.hole} opacity={0.6} />
          <Circle cx={1.5} cy={-16.5} r={2.6} fill={p.glint} stroke={p.bubble} strokeWidth={1.2} />
          <Circle cx={-1} cy={-23} r={3.2} fill={p.glint} stroke={p.bubble} strokeWidth={1.2} />
          <Circle cx={2.5} cy={-30.5} r={2.4} fill={p.glint} stroke={p.bubble} strokeWidth={1.2} />
        </G>
      );
    case 'shell':
      return (
        <G>
          <Path d="M-16 -3C-18 -14 -9 -22 0 -22C9 -22 18 -14 16 -3Z" fill={p.shell} />
          <Path d="M0 -3V-21M-5 -3L-9 -19M5 -3L9 -19M-9 -3L-15 -12M9 -3L15 -12" stroke={p.shellLine} strokeWidth={1.6} strokeLinecap="round" />
          <Path d="M-6 0H6L4 -4H-4Z" fill={p.shellLine} />
        </G>
      );
    case 'moss':
      return (
        <G>
          <Circle cx={0} cy={-12} r={12} fill={p.moss} />
          <Circle cx={-4} cy={-16} r={5} fill={p.mossLight} opacity={0.75} />
          {[
            [5, -7],
            [-6, -6],
            [7, -15],
            [0, -4],
            [-8, -13],
            [3, -20],
          ].map(([x, y], i) => (
            <Circle key={i} cx={x} cy={y} r={1.4} fill={p.mossDeep} />
          ))}
        </G>
      );
    case 'starfish':
      return (
        <G>
          <Path d={starPath(0, -12.5, 13, 5.8)} fill={p.star} strokeLinejoin="round" stroke={p.star} strokeWidth={2.5} />
          {[
            [0, -19],
            [-6, -14],
            [6, -14],
            [-3.6, -7],
            [3.6, -7],
            [0, -12.5],
          ].map(([x, y], i) => (
            <Circle key={i} cx={x} cy={y} r={1.3} fill={p.starLight} />
          ))}
        </G>
      );
    case 'weed':
      return (
        <G fill="none" strokeLinecap="round" strokeWidth={4.5}>
          <Path d="M-6 0C-10 -10 -2 -18 -7 -30" stroke={p.weed} />
          <Path d="M1 0C5 -12 -3 -24 3 -38" stroke={p.weedLight} />
          <Path d="M8 0C11 -8 5 -14 9 -22" stroke={p.weed} />
        </G>
      );
    case 'coral':
      return (
        <G>
          <G fill="none" stroke={p.coral} strokeWidth={5} strokeLinecap="round">
            <Path d="M0 0V-16" />
            <Path d="M0 -15C0 -22 -6 -24 -8 -29" />
            <Path d="M0 -13C4 -19 9 -20 10 -26" />
            <Path d="M-1 -7C-6 -9 -10 -12 -11 -17" />
            <Path d="M1 -5C6 -7 12 -8 13 -13" />
          </G>
          {[
            [-8, -29],
            [10, -26],
            [-11, -17],
            [13, -13],
          ].map(([x, y], i) => (
            <Circle key={i} cx={x} cy={y} r={2.6} fill={p.coralLight} />
          ))}
        </G>
      );
    case 'fish':
      return (
        <G>
          <Path d="M5 0L12 -5.5V5.5Z" fill={p.fishA} />
          <Ellipse cx={-2} cy={0} rx={9} ry={5.6} fill={p.fishA} />
          <Path d="M-1 -5C1 -8 4 -8 5 -5Z" fill={p.fishA} />
          <Circle cx={-6.5} cy={-1} r={1.3} fill={p.eye} />
        </G>
      );
    case 'jelly':
      return (
        <G>
          <G fill="none" stroke={p.jellyDeep} strokeWidth={1.8} strokeLinecap="round">
            <Path d="M-6 1C-8 6 -4 9 -6 15" />
            <Path d="M-2 1.5C-3 7 0 10 -2 16" />
            <Path d="M2 1.5C3 7 0 10 2 16" />
            <Path d="M6 1C8 6 4 9 6 15" />
          </G>
          <Path d="M-11 0C-11 -8 -6 -12 0 -12C6 -12 11 -8 11 0C7 1.6 -7 1.6 -11 0Z" fill={p.jelly} />
          <Ellipse cx={-5} cy={-7.5} rx={2.6} ry={1.6} fill={p.glint} />
          <Circle cx={-3.4} cy={-3.6} r={1.1} fill={p.eye} />
          <Circle cx={3.4} cy={-3.6} r={1.1} fill={p.eye} />
        </G>
      );
    case 'snail':
      return (
        <G>
          <Path d="M-17 0C-17 -4 -13 -6 -9 -6H12C15 -6 16 -3 16 0Z" fill={p.snailBody} />
          <Circle cx={-13} cy={-7} r={4.5} fill={p.snailBody} />
          <Path d="M-14.5 -10L-16.5 -18M-11 -10.5L-10.5 -18.5" stroke={p.snailBody} strokeWidth={2} strokeLinecap="round" />
          <Circle cx={-16.5} cy={-18.5} r={1.7} fill={p.snailBody} />
          <Circle cx={-10.5} cy={-19} r={1.7} fill={p.snailBody} />
          <Circle cx={-14.4} cy={-7.6} r={0.9} fill={p.eye} />
          <Circle cx={3} cy={-13} r={10.5} fill={p.snailShell} />
          <Path d="M3 -13a2.5 2.5 0 1 1 2.5 2.5a5 5 0 1 1 -5 -5a7.5 7.5 0 1 1 7.5 7.5" stroke={p.snailLine} strokeWidth={1.6} strokeLinecap="round" fill="none" />
          <Ellipse cx={-1.5} cy={-20} rx={3} ry={1.4} fill={p.glint} />
        </G>
      );
    case 'cave':
      return (
        <G>
          <Path d="M-35 0C-37 -24 -21 -39 0 -39C21 -39 37 -24 35 0Z" fill={p.rock} />
          <Path d="M-27 -20C-22 -31 -12 -35 -2 -35" stroke={p.glint} strokeWidth={3} strokeLinecap="round" fill="none" />
          <Path d="M-14 0C-14 -13 -8 -20 0 -20C8 -20 14 -13 14 0Z" fill={p.hole} />
          <Ellipse cx={22} cy={-9} rx={5} ry={3} fill={p.rockLight} />
          <Path d="M-20 -36C-16 -42 -6 -42 -3 -38C-9 -35 -16 -35 -20 -36Z" fill={p.moss} />
          <Path d="M8 -39C12 -44 20 -42 22 -37C16 -36 11 -37 8 -39Z" fill={p.mossLight} />
        </G>
      );
    case 'chest':
      return (
        <G>
          <Rect x={-15} y={-15} width={30} height={15} rx={2} fill={p.wood} />
          <Path d="M-15 -15V-19C-15 -25.5 15 -25.5 15 -19V-15Z" fill={p.woodDeep} />
          <Rect x={-11} y={-24} width={3} height={24} fill={p.gold} />
          <Rect x={8} y={-24} width={3} height={24} fill={p.gold} />
          <Rect x={-3.5} y={-18} width={7} height={7} rx={1.5} fill={p.goldDeep} />
          <Circle cx={0} cy={-15} r={1.2} fill={p.woodDeep} />
          <Path d={starPath(12, -27, 3.2, 1.2, 4)} fill={p.gold} />
          <Path d={starPath(-13, -26, 2.2, 0.8, 4)} fill={p.gold} />
        </G>
      );
    case 'castle':
      return (
        <G>
          <Rect x={-10} y={-22} width={20} height={22} fill={p.rockLight} />
          {[-6, -1.5, 3].map((x) => (
            <Rect key={x} x={x} y={-25} width={3} height={3.5} fill={p.rockLight} />
          ))}
          <Rect x={-18} y={-30} width={10} height={30} fill={p.rock} />
          <Rect x={8} y={-30} width={10} height={30} fill={p.rock} />
          {[-18, -14.5, -11, 8, 11.5, 15].map((x) => (
            <Rect key={x} x={x} y={-34} width={3} height={4.5} fill={p.rock} />
          ))}
          <Path d="M-4.5 0V-7A4.5 4.5 0 0 1 4.5 -7V0Z" fill={p.hole} />
          <Rect x={-14.5} y={-23} width={3} height={5} rx={1.5} fill={p.hole} />
          <Rect x={11.5} y={-23} width={3} height={5} rx={1.5} fill={p.hole} />
          <Path d="M13 -34V-42" stroke={p.rockDeep} strokeWidth={1.2} strokeLinecap="round" />
          <Path d="M13 -42L20 -40L13 -38Z" fill={p.accent} />
        </G>
      );
    case 'clam':
      return (
        <G>
          <Circle cx={0} cy={-15} r={15} fill="#FFFFFF" opacity={0.35} />
          <Path d="M-19 -13C-19 -30 -7 -37 0 -37C7 -37 19 -30 19 -13Z" fill={p.clamDeep} />
          <Path d="M0 -14V-35M-8 -14L-12 -31M8 -14L12 -31" stroke={p.clam} strokeWidth={1.6} strokeLinecap="round" opacity={0.7} />
          <Circle cx={0} cy={-13} r={7} fill={p.pearlShade} />
          <Circle cx={-0.8} cy={-13.8} r={5.8} fill={p.pearl} />
          <Ellipse cx={-2.6} cy={-16} rx={2} ry={1.3} fill="#FFFFFF" />
          <Path d="M-22 -12C-19 -1 19 -1 22 -12C12 -8 -12 -8 -22 -12Z" fill={p.clam} />
          <Path d="M-10 -6.5L-11 -2.5M0 -5.5V-1M10 -6.5L11 -2.5" stroke={p.clamDeep} strokeWidth={1.4} strokeLinecap="round" />
        </G>
      );
    case 'duck':
      return (
        <G>
          <Path d="M-10 -9L-14.5 -16L-6 -12Z" fill={p.duck} />
          <Ellipse cx={0} cy={-7} rx={12.5} ry={7.5} fill={p.duck} />
          <Circle cx={6} cy={-17} r={6.5} fill={p.duck} />
          <Path d="M11 -18.5C15 -19 17 -16.5 16 -15.2C14 -14 12 -14.2 11 -15.2Z" fill={p.beak} />
          <Circle cx={7.6} cy={-18.6} r={1.2} fill={p.eye} />
          <Path d="M-6 -9C-3 -4 3 -4 5 -8" stroke={p.duckDeep} strokeWidth={1.8} strokeLinecap="round" fill="none" />
          <Ellipse cx={2.5} cy={-20.5} rx={2} ry={1.1} fill="#FFFFFF" opacity={0.6} />
        </G>
      );
    case 'statue':
      return null; // TankItemArt 에서 루파 그림으로
    case 'ship':
      return (
        <G>
          <Path d="M-2 -20L1 -54" stroke={p.woodDeep} strokeWidth={3} strokeLinecap="round" />
          <Path d="M1 -52L24 -47L19 -40L23 -33L3 -29Z" fill={p.shell} />
          <Path d="M12 -45L16 -44L15 -40L11 -41Z" fill={p.shellLine} opacity={0.6} />
          <Path d="M1 -54L-9 -51L1 -48Z" fill={p.accent} />
          <Path d="M-33 -16L30 -24L23 -3L-27 1Z" fill={p.wood} />
          <Path d="M-33 -16L30 -24" stroke={p.woodDeep} strokeWidth={3} strokeLinecap="round" />
          <Path d="M-30 -8L26 -15" stroke={p.woodDeep} strokeWidth={1.2} opacity={0.6} />
          {[
            [-14, -8.5],
            [0, -10.5],
            [14, -12.5],
          ].map(([x, y], i) => (
            <Circle key={i} cx={x} cy={y} r={2.6} fill={p.hole} stroke={p.gold} strokeWidth={1} />
          ))}
          <Path d="M-24 0C-26 -6 -21 -9 -23 -15M20 -2C22 -7 18 -10 20 -16" stroke={p.weed} strokeWidth={2.6} strokeLinecap="round" fill="none" />
          <Ellipse cx={-6} cy={-3} rx={4} ry={2} fill={p.gold} />
          <Circle cx={-3} cy={-5} r={1.6} fill={p.gold} />
        </G>
      );
    case 'rjelly':
      return (
        <G>
          <Circle cx={0} cy={-2} r={15} fill="#FFFFFF" opacity={0.45} />
          {['#FF8FA3', '#FFB283', '#FFD84D', '#8FD6B0', '#8CC6F2', '#B9A6DF'].map((c, i) => {
            const x = -7.5 + i * 3;
            return <Path key={c} d={`M${x} 1C${x - 2} 6 ${x + 2} 10 ${x} 14C${x - 2} 17 ${x + 1} 19 ${x} 21`} stroke={c} strokeWidth={2} strokeLinecap="round" fill="none" />;
          })}
          <Path d="M-12 0C-12 -9 -6 -13 0 -13C6 -13 12 -9 12 0C8 1.8 -8 1.8 -12 0Z" fill="#FBEFFF" />
          <Path d="M-9.5 -1.5C-9.5 -8 -4.5 -10.8 0 -10.8C4.5 -10.8 9.5 -8 9.5 -1.5" stroke="#FFB283" strokeWidth={1.6} fill="none" />
          <Path d="M-7 -1C-7 -6 -3.5 -8.2 0 -8.2C3.5 -8.2 7 -6 7 -1" stroke="#8FD6B0" strokeWidth={1.6} fill="none" />
          <Circle cx={-3.4} cy={-3.4} r={1.1} fill={p.eye} />
          <Circle cx={3.4} cy={-3.4} r={1.1} fill={p.eye} />
        </G>
      );
    case 'flowers': {
      const spots: [number, number, string][] = [
        [-28, -5, '#FF9EB5'],
        [-14, -10, '#FFFFFF'],
        [0, -12.5, '#FFD84D'],
        [14, -10, '#C9B3F2'],
        [28, -5, '#FF9EB5'],
      ];
      return (
        <G>
          {[-21, -7, 7, 21].map((x, i) => (
            <Ellipse key={x} cx={x} cy={i === 0 || i === 3 ? -5 : -9.5} rx={5} ry={2.6} fill={p.weed} transform={`rotate(${i < 2 ? -20 : 20} ${x} ${i === 0 || i === 3 ? -5 : -9.5})`} />
          ))}
          {spots.map(([x, y, c]) => (
            <G key={x}>
              {[0, 72, 144, 216, 288].map((a) => (
                <Circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * 4.2} cy={y + Math.sin((a * Math.PI) / 180) * 4.2} r={3.6} fill={c} />
              ))}
              <Circle cx={x} cy={y} r={2.6} fill={c === '#FFD84D' ? '#FF9A4D' : '#FFD84D'} />
            </G>
          ))}
        </G>
      );
    }
    case 'pirate':
      return (
        <G>
          <Path d="M-22 -9C-20 -31 20 -31 22 -9Z" fill="#4A4660" />
          <Path d="M-36 -1C-32 -25 32 -25 36 -1C22 -10 -22 -10 -36 -1Z" fill="#3D3A4F" />
          <Path d="M-34 -3C-22 -11 22 -11 34 -3" stroke={p.gold} strokeWidth={2.2} fill="none" strokeLinecap="round" />
          <Circle cx={0} cy={-19} r={5} fill="#FFFFFF" />
          <Circle cx={-1.8} cy={-19.5} r={1.2} fill="#3D3A4F" />
          <Circle cx={1.8} cy={-19.5} r={1.2} fill="#3D3A4F" />
          <Path d="M-6 -11.5L6 -14.5M-6 -14.5L6 -11.5" stroke="#FFFFFF" strokeWidth={1.8} strokeLinecap="round" />
        </G>
      );
    case 'glasses':
      return (
        <G>
          <Path d="M-32 -3L-36 -6M32 -3L36 -6" stroke="#3D3A4F" strokeWidth={2.6} strokeLinecap="round" />
          <Circle cx={-19} cy={0} r={13} fill="#FFFFFF" fillOpacity={0.24} stroke="#3D3A4F" strokeWidth={3} />
          <Circle cx={19} cy={0} r={13} fill="#FFFFFF" fillOpacity={0.24} stroke="#3D3A4F" strokeWidth={3} />
          <Path d="M-6 -1Q0 -5 6 -1" stroke="#3D3A4F" strokeWidth={2.6} fill="none" strokeLinecap="round" />
          <Path d="M-25 -6L-21 -9M13 -6L17 -9" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" opacity={0.8} />
        </G>
      );
    case 'shades':
      return (
        <G>
          <Path d="M-6 -3Q0 -6 6 -3" stroke="#2E2B3F" strokeWidth={3} fill="none" strokeLinecap="round" />
          <Rect x={-35} y={-9} width={29} height={19} rx={8} fill="#2E2B3F" />
          <Rect x={6} y={-9} width={29} height={19} rx={8} fill="#2E2B3F" />
          <Path d="M-29 -3L-22 -7M12 -3L19 -7" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" opacity={0.55} />
          <Path d="M-27 2L-24 0.5M14 2L17 0.5" stroke="#FFFFFF" strokeWidth={1.8} strokeLinecap="round" opacity={0.4} />
        </G>
      );
    case 'bowtie':
      return (
        <G>
          <Path d="M-3 4L-16 -1.5Q-18.5 7 -16 15.5L-3 10Z" fill="#5B7CFA" />
          <Path d="M3 4L16 -1.5Q18.5 7 16 15.5L3 10Z" fill="#5B7CFA" />
          <Rect x={-4} y={2} width={8} height={10} rx={2.5} fill="#3F5BD6" />
          {[
            [-11, 3],
            [-9, 10],
            [11, 3],
            [9, 10],
          ].map(([x, y], i) => (
            <Circle key={i} cx={x} cy={y} r={1.3} fill="#FFFFFF" opacity={0.8} />
          ))}
        </G>
      );
    case 'necklace':
      return (
        <G>
          {Array.from({ length: 9 }, (_, i) => {
            const x = (i - 4) * 7.2;
            const y = 11 - 10 * Math.pow(x / 30, 2);
            const mid = i === 4;
            return <Circle key={i} cx={x} cy={mid ? y + 1.5 : y} r={mid ? 4.6 : 3.3} fill={mid ? '#FFE3EC' : p.pearl} stroke={p.pearlShade} strokeWidth={1.2} />;
          })}
          <Circle cx={-1.4} cy={11} r={1.3} fill="#FFFFFF" />
        </G>
      );
    case 'crown':
      return (
        <G>
          <Path d="M-13 -6L-14.5 -20L-7 -11L0 -23L7 -11L14.5 -20L13 -6Z" fill={p.gold} strokeLinejoin="round" stroke={p.gold} strokeWidth={1.5} />
          <Rect x={-13.5} y={-7} width={27} height={7} rx={1.5} fill={p.goldDeep} />
          <Circle cx={-14.5} cy={-20.5} r={2.2} fill={p.gold} />
          <Circle cx={0} cy={-23.5} r={2.2} fill={p.gold} />
          <Circle cx={14.5} cy={-20.5} r={2.2} fill={p.gold} />
          <Circle cx={-7} cy={-3.5} r={1.8} fill={p.gemA} />
          <Circle cx={0} cy={-3.5} r={2} fill={p.gemB} />
          <Circle cx={7} cy={-3.5} r={1.8} fill={p.gemA} />
          <Path d="M-9 -10L-8.2 -15" stroke="#FFFFFF" strokeWidth={1.6} strokeLinecap="round" opacity={0.7} />
        </G>
      );
  }
}

/** 물건을 SVG 하나로 (크기 k배) */
export function TankItemArt({ id, buddy, k = 1, dark = false }: { id: TankId; buddy: Buddy; k?: number; dark?: boolean }) {
  const [x, y, w, h] = BOX[id];
  if (id === 'statue') return <GoldBuddy buddy={buddy} w={w * k} h={h * k} dark={dark} />;
  return (
    <Svg width={w * k} height={h * k} viewBox={`${x} ${y} ${w} ${h}`}>
      <ItemArt id={id} p={palette(buddy, dark)} />
    </Svg>
  );
}

/** 황금 루파상: 우리 루파 그림을 금빛 한 색으로 + 받침대 */
function GoldBuddy({ buddy, w, h, dark }: { buddy: Buddy; w: number; h: number; dark: boolean }) {
  const img = w * 1.02;
  return (
    <View style={{ width: w, height: h, alignItems: 'center', justifyContent: 'flex-end' }}>
      <View style={{ position: 'absolute', top: 0, width: img, height: img, left: (w - img) / 2 }}>
        <Image source={buddy.hello} style={{ width: img, height: img, tintColor: dark ? '#C99A3A' : '#F5BC45' }} resizeMode="contain" />
        <Image
          source={buddy.hello}
          style={{ position: 'absolute', left: -img * 0.03, top: -img * 0.035, width: img, height: img, tintColor: '#FFE7A3', opacity: dark ? 0.25 : 0.5, transform: [{ scale: 0.88 }] }}
          resizeMode="contain"
        />
      </View>
      <View style={{ width: w * 0.78, height: h * 0.055, borderRadius: 3, backgroundColor: dark ? '#8E89A8' : '#E4DEEE' }} />
      <View style={{ width: w * 0.68, height: h * 0.13, borderBottomLeftRadius: 4, borderBottomRightRadius: 4, backgroundColor: dark ? '#77728F' : '#CFC8DD' }} />
    </View>
  );
}

function FishArt({ color, eye }: { color: string; eye: string }) {
  return (
    <Svg width={26} height={14} viewBox="-13 -7 26 14">
      <Path d="M5 0L12 -5.5V5.5Z" fill={color} />
      <Ellipse cx={-2} cy={0} rx={9} ry={5.6} fill={color} />
      <Path d="M-1 -5C1 -8 4 -8 5 -5Z" fill={color} />
      <Circle cx={-6.5} cy={-1} r={1.3} fill={eye} />
    </Svg>
  );
}

/** 물고기 한 마리: 왼쪽에서 오른쪽으로 갔다가 돌아서 온다 */
function Fish({ x0, x1, y, dur, delay, color, eye, k }: { x0: number; x1: number; y: number; dur: number; delay: number; color: string; eye: string; k: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const ease = Easing.inOut(Easing.sin);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: dur, easing: ease, useNativeDriver: native }),
        Animated.timing(v, { toValue: 2, duration: dur, easing: ease, useNativeDriver: native }),
      ]),
    );
    const t = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(t);
      loop.stop();
    };
  }, [v, dur, delay]);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: x0 - 13,
        top: y - 7,
        transform: [
          { translateX: v.interpolate({ inputRange: [0, 1, 2], outputRange: [0, x1 - x0, 0] }) },
          { translateY: v.interpolate({ inputRange: [0, 0.5, 1, 1.5, 2], outputRange: [0, -5, 0, 4, 0] }) },
          // 그림은 왼쪽을 본다: 오른쪽으로 갈 땐 뒤집기
          { scaleX: v.interpolate({ inputRange: [0, 0.97, 1.03, 1.97, 2], outputRange: [-k, -k, k, k, -k] }) },
          { scaleY: k },
        ],
      }}
    >
      <FishArt color={color} eye={eye} />
    </Animated.View>
  );
}

/** 기포돌에서 올라가는 작은 물방울 */
function Rise({ x, y, top, delay, dark }: { x: number; y: number; top: number; delay: number; dark: boolean }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(v, { toValue: 1, duration: 2600, easing: Easing.in(Easing.quad), useNativeDriver: native }),
        Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: native }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v, delay]);
  const s = 7 + (delay % 3);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: x - s / 2,
        top: y - s,
        width: s,
        height: s,
        borderRadius: s / 2,
        borderWidth: 1,
        borderColor: dark ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.95)',
        backgroundColor: dark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.45)',
        opacity: v.interpolate({ inputRange: [0, 0.1, 0.8, 1], outputRange: [0, 1, 1, 0] }),
        transform: [
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, top - y] }) },
          { translateX: v.interpolate({ inputRange: [0, 0.3, 0.6, 1], outputRange: [0, 3, -2, 2] }) },
        ],
      }}
    />
  );
}

/** 새로 생긴 물건: 톡 하고 나타나며 반짝 고리 */
function Pop({ fresh, delay, children, w, h }: { fresh: boolean; delay: number; children: React.ReactNode; w: number; h: number }) {
  const v = useRef(new Animated.Value(fresh ? 0 : 1)).current;
  const ring = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!fresh) return;
    const t = setTimeout(() => {
      Animated.parallel([
        Animated.spring(v, { toValue: 1, friction: 4.5, tension: 120, useNativeDriver: native }),
        Animated.timing(ring, { toValue: 1, duration: 1100, easing: Easing.out(Easing.cubic), useNativeDriver: native }),
      ]).start();
    }, delay);
    return () => clearTimeout(t);
  }, [fresh, delay, v, ring]);
  const R = Math.max(w, h) * 1.1;
  return (
    <>
      {fresh ? (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: w / 2 - R / 2,
            top: h / 2 - R / 2,
            width: R,
            height: R,
            borderRadius: R / 2,
            borderWidth: 2,
            borderColor: '#FFFFFF',
            opacity: ring.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.95, 0] }),
            transform: [{ scale: ring.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1.5] }) }],
          }}
        />
      ) : null}
      <Animated.View style={{ opacity: v.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }), transform: [{ translateY: (h * 0.5) as number }, { scale: v }, { translateY: (-h * 0.5) as number }] }}>
        {children}
      </Animated.View>
    </>
  );
}

/** 둥실둥실 위아래로 (해파리·고무 오리) */
function Bob({ x, y, amp, dur, tilt = 0, children }: { x: number; y: number; amp: number; dur: number; tilt?: number; children: React.ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const ease = Easing.inOut(Easing.sin);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: dur, easing: ease, useNativeDriver: native }),
        Animated.timing(v, { toValue: 0, duration: dur, easing: ease, useNativeDriver: native }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v, dur]);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: [
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -amp] }) },
          { rotate: v.interpolate({ inputRange: [0, 1], outputRange: [`${-tilt}deg`, `${tilt}deg`] }) },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}

/**
 * 수조 속 바닥 자리 (0~6): 가로·바닥(카드 비율)·최대 폭(카드 폭 비율).
 * 루파(오른쪽)와 숫자(왼쪽 위)를 피해 왼쪽 아래에 앞뒤 두 줄 + 오른쪽 구석 하나.
 * 어느 물건이 어디 갈지는 core/tank.ts 가 크기 순으로 정한다 (ROOMY).
 */
export const SLOT: { x: number; y: number; max: number }[] = [
  { x: 0.06, y: 0.9, max: 0.12 },
  { x: 0.335, y: 0.905, max: 0.14 },
  { x: 0.268, y: 0.982, max: 0.12 },
  { x: 0.925, y: 0.976, max: 0.13 },
  { x: 0.125, y: 0.962, max: 0.2 },
  { x: 0.2, y: 0.908, max: 0.13 },
  { x: 0.42, y: 0.98, max: 0.2 },
];

/**
 * 수조 물건 층. 습관(seed)과 참은 날 합계(kept)만으로 정해진다.
 * from 보다 뒤에 생긴 물건은 delay 뒤에 톡 나타난다 (오늘 막 생긴 것).
 */
export function TankLayer({
  buddy,
  seed,
  width,
  height,
  phase = 'day',
  kept,
  from,
  delay = 1200,
}: {
  buddy: Buddy;
  seed: string;
  width: number;
  height: number;
  phase?: Phase;
  kept: number;
  from?: number;
  delay?: number;
}) {
  const dark = phase === 'night';
  const p = palette(buddy, dark);
  const k = width / 358;
  const W = width;
  const H = height;
  const gifts = tankAt(seed, kept);
  const isFresh = (g: TankGift) => from !== undefined && g.day > from;
  const has = (id: TankId) => gifts.find((g) => g.id === id);
  const floor = gifts.filter((g) => g.kind === 'floor' && g.slot >= 0).sort((a, b) => SLOT[a.slot].y - SLOT[b.slot].y);
  const place = (g: TankGift) => {
    const [, , w0, h0] = BOX[g.id];
    const sl = SLOT[g.slot];
    // 아주 희귀는 두 배 가까이 크게
    const epic = g.rarity === 'epic';
    const ks = Math.min(k * (epic ? 2.05 : 1.4), (sl.max * (epic ? 1.55 : 1) * W) / w0);
    return { ks, w: w0 * ks, h: h0 * ks, x: (sl.x + (epic && g.slot === 6 ? 0.025 : 0)) * W, y: sl.y * H };
  };
  const bub = has('bubbler');
  const fish = has('fish');
  const jelly = has('jelly');
  const duck = has('duck');
  const rjelly = has('rjelly');
  const bp = bub ? place(bub) : null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }}>
      {bp ? [0, 800, 1600, 2300].map((d) => <Rise key={d} x={bp.x} y={bp.y - bp.h * 0.85} top={H * 0.3} delay={d} dark={dark} />) : null}
      {floor.map((g) => {
        const { ks, w, h, x, y } = place(g);
        return (
          <View key={g.id} style={{ position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h }}>
            <Pop fresh={isFresh(g)} delay={delay} w={w} h={h}>
              {g.rarity === 'epic' ? (
                <Glow w={w} h={h} k={k}>
                  <TankItemArt id={g.id} buddy={buddy} k={ks} dark={dark} />
                </Glow>
              ) : (
                <TankItemArt id={g.id} buddy={buddy} k={ks} dark={dark} />
              )}
            </Pop>
          </View>
        );
      })}
      {jelly ? (
        <Bob x={W * 0.355} y={H * 0.65} amp={7 * k} dur={2200} tilt={4}>
          <Pop fresh={isFresh(jelly)} delay={delay} w={24 * k * 1.3} h={30 * k * 1.3}>
            <TankItemArt id="jelly" buddy={buddy} k={k * 1.3} dark={dark} />
          </Pop>
        </Bob>
      ) : null}
      {rjelly ? (
        <Bob x={W * 0.77} y={H * 0.085} amp={6 * k} dur={2600} tilt={5}>
          <Pop fresh={isFresh(rjelly)} delay={delay} w={30 * k * 1.9} h={37 * k * 1.9}>
            <Glow w={30 * k * 1.9} h={37 * k * 1.9} k={k}>
              <TankItemArt id="rjelly" buddy={buddy} k={k * 1.9} dark={dark} />
            </Glow>
          </Pop>
        </Bob>
      ) : null}
      {duck ? (
        <Bob x={W * (rjelly ? 0.4 : 0.55)} y={H * (rjelly ? 0.035 : 0.07)} amp={3 * k} dur={1500} tilt={5}>
          <Pop fresh={isFresh(duck)} delay={delay} w={32 * k * 1.25} h={26 * k * 1.25}>
            <TankItemArt id="duck" buddy={buddy} k={k * 1.25} dark={dark} />
          </Pop>
        </Bob>
      ) : null}
      {fish ? (
        <View style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }}>
          <Pop fresh={isFresh(fish)} delay={delay} w={W * 0.4} h={H * 0.2}>
            <View style={{ width: W, height: H }}>
              <Fish x0={W * 0.08} x1={W * 0.4} y={H * 0.62} dur={5200} delay={0} color={p.fishA} eye={p.eye} k={k * 1.4} />
              <Fish x0={W * 0.12} x1={W * 0.36} y={H * 0.72} dur={6400} delay={700} color={p.fishB} eye={p.eye} k={k * 1.15} />
            </View>
          </Pop>
        </View>
      ) : null}
    </View>
  );
}

const BOX_H = 1.06;

/** 선물 상자 그림 (몸통·뚜껑 따로). gold 는 아주 희귀 */
function BoxPart({ part, size, ribbon, gold }: { part: 'body' | 'lid'; size: number; ribbon: string; gold?: boolean }) {
  const paper = gold ? '#FFE49A' : '#FFFFFF';
  const shade = gold ? '#F7CF6B' : '#EFE9F2';
  const rib = gold ? '#E39A2D' : ribbon;
  const ribDeep = mix(rib, '#000000', 0.12);
  return (
    <Svg width={size} height={size * BOX_H} viewBox="0 0 64 68" style={StyleSheet.absoluteFill}>
      {part === 'body' ? (
        <G>
          <Path d="M10 32H54V58Q54 63 49 63H15Q10 63 10 58Z" fill={paper} />
          <Path d="M10 32H54V37H10Z" fill={shade} />
          <Rect x={27} y={32} width={10} height={31} fill={rib} />
          <Rect x={27} y={32} width={10} height={5} fill={ribDeep} />
        </G>
      ) : (
        <G>
          <Path d="M31 20C22 21 13 18 14 11C15 5 26 7 31 18Z" fill={rib} />
          <Path d="M33 20C42 21 51 18 50 11C49 5 38 7 33 18Z" fill={rib} />
          <Path d="M29 17C24 17 18.5 15.5 18.5 12C19 9.5 25 11.5 29 17ZM35 17C40 17 45.5 15.5 45.5 12C45 9.5 39 11.5 35 17Z" fill={ribDeep} />
          <Rect x={6} y={20} width={52} height={13} rx={4.5} fill={paper} />
          <Rect x={27} y={20} width={10} height={13} fill={rib} />
          <Rect x={27.5} y={13} width={9} height={9} rx={4} fill={ribDeep} />
        </G>
      )}
    </Svg>
  );
}

/**
 * 축하 시트: 상자가 들썩들썩하다가 뚜껑이 날아가고 사라진다 (그 뒤에 수조에 물건이 톡).
 */
export function GiftBox({ size, color, gold, delay = 150 }: { size: number; color: string; gold?: boolean; delay?: number }) {
  const shake = useRef(new Animated.Value(0)).current;
  const open = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const t = (v: number, d: number) => Animated.timing(shake, { toValue: v, duration: d, easing: Easing.inOut(Easing.quad), useNativeDriver: native });
    Animated.sequence([
      Animated.delay(delay),
      t(-1, 90),
      t(1, 120),
      t(-0.8, 120),
      t(0.8, 120),
      t(0, 90),
      Animated.timing(open, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: native }),
    ]).start();
  }, [shake, open, delay]);
  return (
    <Animated.View
      pointerEvents="none"
      style={{ width: size, height: size * BOX_H, transform: [{ rotate: shake.interpolate({ inputRange: [-1, 1], outputRange: ['-9deg', '9deg'] }) }] }}
    >
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: open.interpolate({ inputRange: [0, 0.55, 1], outputRange: [1, 1, 0] }) }]}>
        <BoxPart part="body" size={size} ribbon={color} gold={gold} />
      </Animated.View>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            opacity: open.interpolate({ inputRange: [0, 0.5, 0.9], outputRange: [1, 1, 0], extrapolate: 'clamp' }),
            transform: [
              { translateY: open.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.6] }) },
              { rotate: open.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '24deg'] }) },
            ],
          },
        ]}
      >
        <BoxPart part="lid" size={size} ribbon={color} gold={gold} />
      </Animated.View>
    </Animated.View>
  );
}

/** 홈 수조: 와 있는 선물. 물방울 안에 떠 있다가 가끔 들썩인다. 누르면 연다 */
export function GiftBubble({ size, color, dark = false, count, onPress }: { size: number; color: string; dark?: boolean; count: number; onPress: () => void }) {
  const v = useRef(new Animated.Value(0)).current;
  const wig = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const ease = Easing.inOut(Easing.sin);
    const up = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 1700, easing: ease, useNativeDriver: native }),
        Animated.timing(v, { toValue: 0, duration: 1700, easing: ease, useNativeDriver: native }),
      ]),
    );
    const t = (to: number, d: number) => Animated.timing(wig, { toValue: to, duration: d, useNativeDriver: native });
    const shake = Animated.loop(Animated.sequence([Animated.delay(1500), t(-1, 80), t(1, 110), t(-1, 110), t(1, 110), t(0, 80)]));
    up.start();
    shake.start();
    return () => {
      up.stop();
      shake.stop();
    };
  }, [v, wig]);
  const box = size * 0.6;
  return (
    <Animated.View style={{ transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [3, -5] }) }] }}>
      <Pressable accessibilityRole="button" accessibilityLabel={`깜짝 선물 ${count}개 열기`} onPress={onPress} hitSlop={8} style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size} viewBox="0 0 80 80" style={StyleSheet.absoluteFill}>
          <Circle cx={40} cy={40} r={38.5} fill="#FFFFFF" fillOpacity={dark ? 0.16 : 0.5} stroke="#FFFFFF" strokeOpacity={dark ? 0.7 : 1} strokeWidth={2} />
          <Path d="M13 34Q17 19 30 13" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" fill="none" />
        </Svg>
        <Animated.View style={{ width: box, height: box * BOX_H, marginTop: -size * 0.02, transform: [{ rotate: wig.interpolate({ inputRange: [-1, 1], outputRange: ['-8deg', '8deg'] }) }] }}>
          <BoxPart part="body" size={box} ribbon={color} />
          <BoxPart part="lid" size={box} ribbon={color} />
        </Animated.View>
        {count > 1 ? (
          <View style={{ position: 'absolute', right: 0, top: 0, minWidth: 24, height: 24, borderRadius: 12, paddingHorizontal: 6, backgroundColor: color, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#FFFFFF' }}>
            <T v="micro" color="#FFFFFF" style={{ fontSize: 12 }}>
              {count}
            </T>
          </View>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

/** 칸·알약에 쓰는 한 가지 색 그림 (24×24). cut 은 바탕색: 무늬를 파낼 때. gift 는 아직 모르는 선물 */
export function TankGlyph({ id, size = 20, color, cut }: { id: TankId | 'gift'; size?: number; color: string; cut?: string }) {
  const sw = 1.5;
  let body: React.ReactNode;
  switch (id) {
    case 'gift':
      body = (
        <>
          <Rect x={4.5} y={11} width={15} height={9.5} rx={2} fill={color} />
          <Rect x={3} y={7.5} width={18} height={4.5} rx={1.6} fill={color} />
          <Path d="M12 7.5C10 3.5 6.5 3.5 6.8 5.6C7 7 9.5 7.5 12 7.5C14.5 7.5 17 7 17.2 5.6C17.5 3.5 14 3.5 12 7.5Z" fill={color} />
          {cut ? <Path d="M12 8V20.5M4.5 12H19.5" stroke={cut} strokeWidth={sw} /> : null}
        </>
      );
      break;
    case 'pebble':
      body = (
        <>
          <Ellipse cx={9.5} cy={14.5} rx={6.5} ry={4.6} fill={color} />
          <Ellipse cx={17} cy={16.2} rx={4.4} ry={3.2} fill={color} />
          <Ellipse cx={13} cy={8.6} rx={3.2} ry={2.4} fill={color} />
        </>
      );
      break;
    case 'bubbler':
      body = (
        <>
          <Rect x={6} y={14} width={12} height={6.5} rx={3.2} fill={color} />
          <Circle cx={12} cy={9.6} r={2.1} fill={color} />
          <Circle cx={14.6} cy={4.8} r={1.5} fill={color} />
        </>
      );
      break;
    case 'shell':
      body = (
        <>
          <Path d="M4.5 17C4 10.5 7.8 5 12 5s8 5.5 7.5 12z" fill={color} />
          <Path d="M10 17h4l-.6 2.5h-2.8z" fill={color} />
          {cut ? <Path d="M12 16.5V8M8.6 16.5 7.4 10M15.4 16.5l1.2-6.5" stroke={cut} strokeWidth={sw} strokeLinecap="round" /> : null}
        </>
      );
      break;
    case 'moss':
      body = (
        <>
          <Circle cx={12} cy={12.5} r={7.5} fill={color} />
          {cut
            ? [
                [9.5, 10.5],
                [14.5, 11.5],
                [11.5, 15.5],
              ].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={1.1} fill={cut} />)
            : null}
        </>
      );
      break;
    case 'starfish':
      body = <Path d={starPath(12, 12.8, 9, 4)} fill={color} stroke={color} strokeWidth={1.6} strokeLinejoin="round" />;
      break;
    case 'weed':
      body = (
        <>
          <Path d="M8 21C6 16 10 13 7.5 7" stroke={color} strokeWidth={2.6} strokeLinecap="round" fill="none" />
          <Path d="M12.5 21C14.5 15 10.5 10 13 3.5" stroke={color} strokeWidth={2.6} strokeLinecap="round" fill="none" />
          <Path d="M17 21C18.5 17 16 15 17.5 11" stroke={color} strokeWidth={2.6} strokeLinecap="round" fill="none" />
        </>
      );
      break;
    case 'coral':
      body = (
        <Path
          d="M12 21V13M12 14C12 10 8 9 7.5 5.5M12 12C14 9 16.5 9 17 5.5M12 17C9 16 6 15 5.5 11.5M12 16C15 15 18 14.5 18.5 11"
          stroke={color}
          strokeWidth={2.8}
          strokeLinecap="round"
          fill="none"
        />
      );
      break;
    case 'fish':
      body = (
        <>
          <Path d="M15.5 12l5.5-4.5v9z" fill={color} />
          <Ellipse cx={10.5} cy={12} rx={7} ry={4.6} fill={color} />
          {cut ? <Circle cx={7.2} cy={11.2} r={1.1} fill={cut} /> : null}
        </>
      );
      break;
    case 'jelly':
      body = (
        <>
          <Path d="M4.5 12.5C4.5 7 8 4 12 4s7.5 3 7.5 8.5z" fill={color} />
          <Path d="M8 13.5c-1 3 1 4 0 7M12 13.5v7.5M16 13.5c1 3-1 4 0 7" stroke={color} strokeWidth={1.8} strokeLinecap="round" fill="none" />
        </>
      );
      break;
    case 'snail':
      body = (
        <>
          <Path d="M3 19.5C3 17 5 16 7 16h12c1.5 0 2 1.5 2 3.5z" fill={color} />
          <Path d="M6.5 16 4.8 11M8.8 16V11" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
          <Circle cx={14} cy={11} r={6} fill={color} />
          {cut ? <Circle cx={14} cy={11} r={2.6} stroke={cut} strokeWidth={sw} fill="none" /> : null}
        </>
      );
      break;
    case 'cave':
      body = <Path d="M3.5 19.5C3.5 10 7.5 5 12 5s8.5 5 8.5 14.5H15c0-3.6-1.2-6-3-6s-3 2.4-3 6z" fill={color} />;
      break;
    case 'chest':
      body = (
        <>
          <Path d="M4 10.5V9C4 5.5 20 5.5 20 9v1.5z" fill={color} />
          <Rect x={4} y={11.5} width={16} height={8.5} rx={1.5} fill={color} />
          {cut ? <Rect x={10.6} y={9.5} width={2.8} height={4} rx={0.8} fill={cut} /> : null}
        </>
      );
      break;
    case 'castle':
      body = (
        <>
          <Path d="M3.5 20.5V6.5h1.8v1.8h1.4V6.5h1.8v1.8h1.4V6.5h1.6v4.5h1v4.5h-1V11h-.5z" fill={color} />
          <Path d="M20.5 20.5V6.5h-1.8v1.8h-1.4V6.5h-1.8v1.8h-1.4V6.5h-1.6v4.5h-1v4.5h1V11h.5z" fill={color} />
          <Rect x={8} y={10.5} width={8} height={10} fill={color} />
          {cut ? <Path d="M10.5 20.5V17.5a1.5 1.5 0 0 1 3 0v3z" fill={cut} /> : null}
        </>
      );
      break;
    case 'clam':
      body = (
        <>
          <Path d="M5.2 10.4C4.6 5.2 8.4 2.6 12.6 3.2c3.8.6 6.6 3.4 6.4 7.2z" fill={color} />
          <Path d="M3.5 13c1 6.6 16 6.6 17 0z" fill={color} />
          <Circle cx={12} cy={11.6} r={3.3} fill={color} stroke={cut ?? 'none'} strokeWidth={cut ? 1.5 : 0} />
        </>
      );
      break;
    case 'duck':
      body = (
        <>
          <Path d="M3.5 12 5 16.5 8 14z" fill={color} />
          <Ellipse cx={11} cy={15.5} rx={8} ry={4.8} fill={color} />
          <Circle cx={15.5} cy={8.8} r={4} fill={color} />
          <Path d="M19 8.2 22.5 9.2 19 10.8z" fill={color} />
          {cut ? <Circle cx={16.4} cy={8} r={0.9} fill={cut} /> : null}
        </>
      );
      break;
    case 'statue':
      body = (
        <>
          <Ellipse cx={12} cy={8.5} rx={5.2} ry={4.2} fill={color} />
          <Path d="M6.8 7 3.8 5M6.8 9H3.2M6.9 10.6 4 12.4M17.2 7l3-2M17.2 9h3.6M17.1 10.6l2.9 1.8" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
          <Path d="M9 12.5h6l.8 4H8.2z" fill={color} />
          <Rect x={6} y={17} width={12} height={4} rx={1} fill={color} />
          {cut ? <Path d="M10.4 8.3h.1M13.5 8.3h.1" stroke={cut} strokeWidth={1.6} strokeLinecap="round" /> : null}
        </>
      );
      break;
    case 'ship':
      body = (
        <>
          <Path d="M2.5 15 21 12.5l-2 7H5z" fill={color} />
          <Path d="M11.5 13V3" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
          <Path d="M12 3.5 19 5l-1.5 2.5 1.5 2.5-7 1z" fill={color} />
          {cut ? <Circle cx={9} cy={16} r={1.1} fill={cut} /> : null}
          {cut ? <Circle cx={14} cy={15.4} r={1.1} fill={cut} /> : null}
        </>
      );
      break;
    case 'rjelly':
      body = (
        <>
          <Path d="M4.5 12.5C4.5 7 8 4 12 4s7.5 3 7.5 8.5z" fill={color} />
          <Path d="M7 13.5c-1 3 1 4 0 7M10.3 13.5c-.6 3 .6 4 0 7.5M13.7 13.5c.6 3-.6 4 0 7.5M17 13.5c1 3-1 4 0 7" stroke={color} strokeWidth={1.6} strokeLinecap="round" fill="none" />
          {cut ? <Path d="M7.5 11c0-2.6 2-4.4 4.5-4.4s4.5 1.8 4.5 4.4" stroke={cut} strokeWidth={1.2} fill="none" /> : null}
        </>
      );
      break;
    case 'flowers':
      body = (
        <>
          {[
            [6, 14],
            [12, 10.5],
            [18, 14],
          ].map(([x, y]) => (
            <G key={x}>
              <Circle cx={x} cy={y} r={3.6} fill={color} />
              {cut ? <Circle cx={x} cy={y} r={1.2} fill={cut} /> : null}
            </G>
          ))}
          <Path d="M3 18.5Q12 15 21 18.5" stroke={color} strokeWidth={1.6} strokeLinecap="round" fill="none" />
        </>
      );
      break;
    case 'pirate':
      body = (
        <>
          <Path d="M7 13C7.5 6 16.5 6 17 13Z" fill={color} />
          <Path d="M2 17C3 9.5 21 9.5 22 17C17 14 7 14 2 17Z" fill={color} />
          {cut ? <Circle cx={12} cy={10.5} r={1.8} fill={cut} /> : null}
        </>
      );
      break;
    case 'glasses':
      body = (
        <>
          <Circle cx={7} cy={12.5} r={4.3} stroke={color} strokeWidth={1.8} fill="none" />
          <Circle cx={17} cy={12.5} r={4.3} stroke={color} strokeWidth={1.8} fill="none" />
          <Path d="M11.3 12Q12 10.8 12.7 12" stroke={color} strokeWidth={1.6} fill="none" />
        </>
      );
      break;
    case 'shades':
      body = (
        <>
          <Rect x={2} y={9.5} width={8.6} height={6.4} rx={2.6} fill={color} />
          <Rect x={13.4} y={9.5} width={8.6} height={6.4} rx={2.6} fill={color} />
          <Path d="M10.6 11Q12 10 13.4 11" stroke={color} strokeWidth={1.4} fill="none" />
        </>
      );
      break;
    case 'bowtie':
      body = (
        <>
          <Path d="M10.5 10.5 4 7v10l6.5-3.5zM13.5 10.5 20 7v10l-6.5-3.5z" fill={color} />
          <Rect x={10} y={9.5} width={4} height={5} rx={1.3} fill={color} />
          {cut ? <Path d="M10 12h4" stroke={cut} strokeWidth={0.8} /> : null}
        </>
      );
      break;
    case 'necklace':
      body = (
        <>
          {Array.from({ length: 7 }, (_, i) => {
            const x = 4 + i * 2.67;
            const y = 15 - 7 * Math.pow((x - 12) / 8, 2);
            return <Circle key={i} cx={x} cy={y} r={i === 3 ? 2.4 : 1.6} fill={color} />;
          })}
        </>
      );
      break;
    case 'crown':
      body = (
        <>
          <Path d="M4 17.5 3 7.5l5 4.5L12 4.5l4 7.5 5-4.5-1 10z" fill={color} stroke={color} strokeWidth={1} strokeLinejoin="round" />
          <Rect x={4} y={17.8} width={16} height={2.6} rx={1} fill={color} />
          {cut ? <Circle cx={12} cy={14.5} r={1.4} fill={cut} /> : null}
        </>
      );
      break;
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {body}
    </Svg>
  );
}

/** 반짝 하나: 4갈래 별이 켜졌다 꺼졌다 */
function Twinkle({ x, y, size, delay, color }: { x: number; y: number; size: number; delay: number; color: string }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(v, { toValue: 1, duration: 600, easing: Easing.out(Easing.quad), useNativeDriver: native }),
        Animated.timing(v, { toValue: 0, duration: 700, easing: Easing.in(Easing.quad), useNativeDriver: native }),
        Animated.delay(900 - (delay % 900)),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v, delay]);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: x - size / 2,
        top: y - size / 2,
        opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }),
        transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '45deg'] }) }],
      }}
    >
      <Svg width={size} height={size} viewBox="-10 -10 20 20">
        <Path d={starPath(0, 0, 10, 2.6, 4)} fill={color} />
      </Svg>
    </Animated.View>
  );
}

const AROUND: [number, number, number][] = [
  [-0.1, 0.12, 1],
  [1.08, 0.28, 0.85],
  [0.8, -0.16, 1.2],
  [0.2, -0.2, 0.75],
  [1.04, 0.86, 0.7],
  [-0.08, 0.8, 0.65],
  [0.5, -0.3, 0.6],
];

/** 아주 희귀 물건: 뒤에 은은한 금빛, 앞에 반짝이. 빛은 물건을 덮지 않게 꼭 뒤에 */
export function Glow({ w, h, k = 1, children }: { w: number; h: number; k?: number; children: React.ReactNode }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const R = Math.max(w, h) * 1.7;
  return (
    <View style={{ width: w, height: h }}>
      {/* 가장자리로 갈수록 사라지는 빛 (딱 잘린 동그라미로 보이지 않게) */}
      <Svg width={R} height={R} viewBox="0 0 100 100" style={{ position: 'absolute', left: w / 2 - R / 2, top: h * 0.55 - R / 2 }}>
        <Defs>
          <RadialGradient id={`halo${id}`} cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor="#FFD866" stopOpacity={0.75} />
            <Stop offset="0.5" stopColor="#FFD866" stopOpacity={0.4} />
            <Stop offset="1" stopColor="#FFD866" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={50} cy={50} r={50} fill={`url(#halo${id})`} />
      </Svg>
      <View>{children}</View>
      <Sparkles w={w} h={h} k={k} />
    </View>
  );
}

/** 둘레에서 반짝이는 별 */
export function Sparkles({ w, h, k = 1, color = '#FFC93D' }: { w: number; h: number; k?: number; color?: string }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: w, height: h }}>
      {AROUND.map(([x, y, s], i) => (
        <Twinkle key={i} x={x * w} y={y * h} size={19 * k * s} delay={i * 290} color={i % 3 === 2 ? '#FFFFFF' : color} />
      ))}
    </View>
  );
}
