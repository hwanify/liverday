import { ReactNode, useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import type { GuestId } from '../core/guest';
import { mix } from './Pond';
import { T } from './T';
import { Glow, starPath } from './Tank';
import { c, night as N } from './tokens';

const native = Platform.OS !== 'web';

/** 손님 그림 상자: 가로 100 · 세로 80, 가운데가 (0,0). 다들 왼쪽(루파와 숫자 쪽)을 보고 들어온다 */
const W0 = 100;
const H0 = 80;

const EYE = '#4B2C48';

/** 루파와 같은 얼굴: 동그란 눈 둘, 작은 웃음, 볼 */
function Face({ x, y, gap = 13, r = 2.6, cheek, smile = 4.4 }: { x: number; y: number; gap?: number; r?: number; cheek?: string; smile?: number }) {
  return (
    <G>
      {cheek ? (
        <>
          <Ellipse cx={x - gap / 2 - r - 1.6} cy={y + 4.6} rx={3} ry={1.9} fill={cheek} />
          <Ellipse cx={x + gap / 2 + r + 1.6} cy={y + 4.6} rx={3} ry={1.9} fill={cheek} />
        </>
      ) : null}
      <Circle cx={x - gap / 2} cy={y} r={r} fill={EYE} />
      <Circle cx={x + gap / 2} cy={y} r={r} fill={EYE} />
      <Path d={`M${x - smile} ${y + 3.6}Q${x} ${y + 3.6 + smile * 0.95} ${x + smile} ${y + 3.6}`} stroke={EYE} strokeWidth={1.7} strokeLinecap="round" fill="none" />
    </G>
  );
}

function Art({ id, t }: { id: GuestId; t: (c: string) => string }) {
  switch (id) {
    case 'turtle': {
      const skin = t('#BFE0A0');
      const shell = t('#5FA67A');
      const deep = t('#47875F');
      return (
        <G>
          <Path d="M34 12C42 10 46 14 47 18C41 20 36 19 32 16Z" fill={skin} />
          <Path d="M22 14C30 18 34 26 31 32C22 31 14 24 12 16Z" fill={skin} />
          <Path d="M-14 -20C6 -34 36 -20 38 12C22 18 -8 18 -20 12C-22 -2 -20 -14 -14 -20Z" fill={shell} />
          <Path d="M4 -16L14 -14L17 -4L8 2L-2 -3L-3 -11Z" fill={deep} />
          <Path d="M22 -14C27 -10 31 -4 32 2L24 3L21 -5Z" fill={deep} />
          <Path d="M-12 -14L-8 -10L-8 -2L-17 1C-17 -5 -15 -11 -12 -14Z" fill={deep} />
          <Path d="M-4 3L8 8L6 14C0 15 -6 15 -11 14Z" fill={deep} />
          <Path d="M14 7L24 9L27 14C22 15 17 15 12 15Z" fill={deep} />
          <Path d="M-21 10C-6 18 22 18 38 10C40 14 38 18 34 19C18 23 -6 23 -19 18C-22 16 -23 13 -21 10Z" fill={t('#E9E3A8')} />
          <Circle cx={-29} cy={-2} r={16} fill={skin} />
          <Face x={-32} y={-4} gap={12} cheek={t('#F6B3A0')} />
          <Path d="M-8 16C-6 26 -14 36 -24 36C-28 28 -22 18 -14 14Z" fill={skin} />
        </G>
      );
    }
    case 'seahorse': {
      const body = t('#FFB26B');
      const deep = t('#F08A3C');
      const light = t('#FFD9AE');
      return (
        <G>
          <Path d="M14 -4C28 -12 32 0 26 12C22 10 16 10 12 10Z" fill={t('#FFD66B')} />
          <Path d="M16 0L27 -3M15 5L28 5" stroke={deep} strokeWidth={1.4} strokeLinecap="round" />
          <Path d="M4 6C10 20 8 30 -2 32C-11 33 -14 24 -7 21C-3 20 -1 24 -4 25" stroke={body} strokeWidth={8} strokeLinecap="round" fill="none" />
          <Path d="M-4 -14C-14 -4 -12 12 2 16C16 16 20 2 14 -8C10 -14 2 -18 -4 -14Z" fill={body} />
          <Path d="M-8 -2C-10 6 -6 12 1 14C6 8 4 0 -1 -5Z" fill={light} />
          <Path d="M-8 3L2 2M-6 8L3 7" stroke={body} strokeWidth={1.6} strokeLinecap="round" />
          <Path d="M-6 -36L-2 -30L3 -37L6 -29L13 -32L11 -24Z" fill={deep} />
          <Circle cx={0} cy={-19} r={14} fill={body} />
          <Path d="M-10 -20C-18 -20 -24 -19 -27 -17C-29 -14 -28 -11 -25 -10C-18 -10 -12 -9 -7 -9Z" fill={body} />
          <Ellipse cx={-26.4} cy={-13.6} rx={2} ry={3.6} fill={deep} />
          <Circle cx={-2} cy={-21} r={3} fill={EYE} />
          <Ellipse cx={3.5} cy={-14.5} rx={3.4} ry={2.1} fill={t('#FF8E7A')} />
        </G>
      );
    }
    case 'octopus': {
      const body = t('#FF8C82');
      const deep = t('#E96A66');
      return (
        <G>
          <Path d="M-14 6C-20 14 -30 12 -36 20M-9 8C-12 20 -22 22 -24 32M-3 9C-4 20 -8 26 -7 34M14 6C20 14 30 12 36 20M9 8C12 20 22 22 24 32M3 9C4 20 8 26 7 34" stroke={body} strokeWidth={8.5} strokeLinecap="round" fill="none" />
          <Path d="M-25 -10C-25 -28 -13 -38 0 -38C13 -38 25 -28 25 -10C25 6 14 14 0 14C-14 14 -25 6 -25 -10Z" fill={body} />
          <Ellipse cx={11} cy={-27} rx={3.6} ry={2.6} fill={deep} opacity={0.6} />
          <Ellipse cx={17} cy={-20} rx={2.2} ry={1.7} fill={deep} opacity={0.6} />
          <Circle cx={-36} cy={21} r={1.7} fill={deep} />
          <Circle cx={36} cy={21} r={1.7} fill={deep} />
          <Circle cx={-24} cy={32} r={1.7} fill={deep} />
          <Circle cx={24} cy={32} r={1.7} fill={deep} />
          <Face x={-3} y={-9} gap={17} r={3} cheek={t('#FFC1B0')} smile={5} />
        </G>
      );
    }
    case 'puffer': {
      const body = t('#FFD262');
      const deep = t('#F0AE35');
      const spikes = Array.from({ length: 16 }, (_, i) => (i * Math.PI) / 8 + 0.2);
      return (
        <G>
          <Path d="M24 -4C32 -14 42 -14 42 -10C42 -5 38 -2 38 0C38 3 42 6 41 10C40 13 32 12 24 5Z" fill={deep} />
          {spikes.map((a, i) => (
            <Path key={i} d="M-3.4 0L0 -8L3.4 0Z" fill={deep} transform={`translate(${Math.cos(a) * 27.5} ${Math.sin(a) * 27.5}) rotate(${(a * 180) / Math.PI + 90})`} />
          ))}
          <Circle cx={0} cy={0} r={29} fill={body} />
          <Path d="M-28 6C-14 12 14 12 28 6C26 20 14 29 0 29C-14 29 -26 20 -28 6Z" fill={t('#FFF6DC')} />
          <Ellipse cx={8} cy={-20} rx={4} ry={2.6} fill={deep} opacity={0.65} />
          <Ellipse cx={16} cy={-13} rx={2.8} ry={2.1} fill={deep} opacity={0.65} />
          <Ellipse cx={-1} cy={-23} rx={2.4} ry={1.7} fill={deep} opacity={0.65} />
          <Path d="M17 2C26 -2 28 8 20 10C17 9 16 5 17 2Z" fill={deep} />
          <Circle cx={-17} cy={-4} r={3.2} fill={EYE} />
          <Circle cx={3} cy={-4} r={3.2} fill={EYE} />
          <Ellipse cx={-22.5} cy={2.5} rx={3.2} ry={2} fill={t('#FFA98A')} />
          <Ellipse cx={8.5} cy={2.5} rx={3.2} ry={2} fill={t('#FFA98A')} />
          <Ellipse cx={-7} cy={2.4} rx={2.6} ry={3} fill={EYE} />
        </G>
      );
    }
    case 'ray': {
      const body = t('#7FA9E6');
      const deep = t('#5F89CC');
      return (
        <G>
          <Path d="M8 14C16 28 26 26 30 34" stroke={deep} strokeWidth={4} strokeLinecap="round" fill="none" />
          <Path d="M0 -26C16 -26 26 -14 47 -10C44 2 26 12 12 18C4 22 -4 22 -12 18C-26 12 -44 2 -47 -10C-26 -14 -16 -26 0 -26Z" fill={body} />
          <Path d="M-22 -8C-14 10 14 10 22 -8C18 10 10 19 0 19C-10 19 -18 10 -22 -8Z" fill={t('#A9C8F4')} />
          <Circle cx={22} cy={-10} r={2.4} fill={t('#B9D4F8')} />
          <Circle cx={29} cy={-7} r={1.8} fill={t('#B9D4F8')} />
          <Circle cx={-22} cy={-10} r={2.4} fill={t('#B9D4F8')} />
          <Circle cx={-29} cy={-7} r={1.8} fill={t('#B9D4F8')} />
          <Face x={0} y={-10} gap={16} r={3} cheek={t('#F3AFC6')} smile={5} />
        </G>
      );
    }
    case 'shrimp': {
      const body = t('#FF9A76');
      const deep = t('#EE7350');
      return (
        <G>
          <Path d="M-24 -20C-34 -34 -44 -32 -47 -24M-20 -22C-24 -36 -34 -40 -42 -37" stroke={deep} strokeWidth={1.8} strokeLinecap="round" fill="none" />
          <Path d="M20 20C30 18 36 24 34 30C28 32 22 30 18 26ZM18 24C24 30 22 38 15 38C11 34 12 28 14 24Z" fill={deep} />
          <Path d="M-15 2L-19 15M-6 2L-9 17M3 2L1 17" stroke={deep} strokeWidth={3} strokeLinecap="round" />
          <Path d="M-32 -8C-34 -20 -22 -28 -8 -26C16 -24 34 -8 28 14C26 22 20 28 14 28C10 24 14 20 14 14C14 8 6 6 -4 8C-18 11 -30 6 -32 -8Z" fill={body} />
          <Path d="M2 -24C-2 -14 -2 -2 2 7M13 -19C8 -10 7 -2 9 8M23 -9C18 -5 14 2 14 12M28 4C22 6 17 10 14 17" stroke={deep} strokeWidth={1.8} strokeLinecap="round" fill="none" opacity={0.75} />
          <Face x={-18} y={-10} gap={12} cheek={t('#FFD0BC')} />
        </G>
      );
    }
    case 'squid': {
      const body = t('#E9A6E0');
      const deep = t('#CB7CC6');
      return (
        <G>
          <Path d="M-12 18C-14 26 -20 28 -20 35M-6 20C-7 27 -9 30 -8 37M0 20V37M6 20C7 27 9 30 8 37M12 18C14 26 20 28 20 35" stroke={deep} strokeWidth={5.4} strokeLinecap="round" fill="none" />
          <Path d="M0 -40C8 -34 26 -26 27 -16C22 -11 14 -13 10 -16H-10C-14 -13 -22 -11 -27 -16C-26 -26 -8 -34 0 -40Z" fill={deep} />
          <Path d="M0 -38C10 -30 17 -14 17 4C17 18 9 23 0 23C-9 23 -17 18 -17 4C-17 -14 -10 -30 0 -38Z" fill={body} />
          <Circle cx={6} cy={-16} r={2} fill={deep} opacity={0.7} />
          <Circle cx={0} cy={-22} r={1.6} fill={deep} opacity={0.7} />
          <Circle cx={-5} cy={-14} r={1.6} fill={deep} opacity={0.7} />
          <Face x={-1} y={5} gap={15} r={2.9} cheek={t('#FF9DB8')} />
        </G>
      );
    }
    case 'angel': {
      const body = t('#FFD15A');
      const stripe = t('#4F6CC8');
      return (
        <G>
          <Path d="M24 -2C34 -14 44 -16 46 -12C42 -4 42 4 46 12C44 16 34 13 24 4Z" fill={stripe} />
          <Path d="M-8 -18C4 -30 16 -38 34 -39C27 -31 24 -22 23 -12Z" fill={stripe} />
          <Path d="M-8 18C4 30 16 38 34 39C27 31 24 22 23 12Z" fill={stripe} />
          <Path d="M-36 0C-28 -18 -10 -26 6 -24C18 -21 27 -10 28 0C27 10 18 21 6 24C-10 26 -28 18 -36 0Z" fill={body} />
          <Path d="M-7 -24.4C-2 -10 -2 10 -7 24.4L2 25C8 10 8 -10 2 -25Z" fill={stripe} />
          <Path d="M13.4 -21.4C17.6 -8 17.6 8 13.4 21.4L21.4 15.4C24.4 6 24.4 -6 21.4 -15.4Z" fill={stripe} />
          <Path d="M6 0C14 -2 16 8 10 11C6 9 4 4 6 0Z" fill={t('#FFE9A8')} />
          <Circle cx={-20} cy={-4} r={3.2} fill={EYE} />
          <Ellipse cx={-14.4} cy={3} rx={3.2} ry={2} fill={t('#FFA36B')} />
          <Path d="M-33 4Q-28 8.4 -23 6" stroke={EYE} strokeWidth={1.7} strokeLinecap="round" fill="none" />
        </G>
      );
    }
    case 'penguin': {
      const body = t('#4D5C86');
      const white = t('#FFFFFF');
      return (
        <G>
          <Ellipse cx={-8} cy={35} rx={7} ry={3.8} fill={t('#FFAC4A')} />
          <Ellipse cx={9} cy={35} rx={7} ry={3.8} fill={t('#FFAC4A')} />
          <Path d="M-20 2C-30 6 -34 16 -33 22C-26 22 -20 16 -17 12Z" fill={body} />
          <Path d="M20 0C32 -4 38 -12 38 -18C30 -19 22 -13 17 -7Z" fill={body} />
          <Path d="M0 -38C15 -38 23 -27 23 -8C23 4 24 12 22 20C20 31 11 35 0 35C-11 35 -20 31 -22 20C-24 12 -23 4 -23 -8C-23 -27 -15 -38 0 -38Z" fill={body} />
          <Path d="M-1 -20C4 -29 18 -27 18 -14C18 -8 16 -4 16 4C18 22 12 32 0 32C-12 32 -18 22 -16 4C-16 -4 -19 -8 -19 -14C-19 -27 -6 -29 -1 -20Z" fill={white} />
          <Path d="M-20 -1C-8 5 8 5 20 -1L21 5C8 12 -8 12 -21 5Z" fill={t('#FF7F7A')} />
          <Path d="M9 6L18 4L20 19L11 20Z" fill={t('#EB6562')} />
          <Circle cx={-9} cy={-15} r={2.9} fill={EYE} />
          <Circle cx={8} cy={-15} r={2.9} fill={EYE} />
          <Ellipse cx={-14} cy={-9.4} rx={3} ry={1.9} fill={t('#FFC0BC')} />
          <Ellipse cx={13} cy={-9.4} rx={3} ry={1.9} fill={t('#FFC0BC')} />
          <Path d="M-5 -11.6C-3 -13.4 2 -13.4 4 -11.6C3 -8 1 -6.4 -0.5 -6.4C-2 -6.4 -4 -8 -5 -11.6Z" fill={t('#FFAC4A')} />
        </G>
      );
    }
    case 'otter': {
      const body = t('#B07C56');
      const deep = t('#8F6040');
      const light = t('#F0DCC3');
      return (
        <G>
          <Path d="M14 22C28 24 36 18 42 22C40 31 26 36 12 32Z" fill={deep} />
          <Circle cx={-17} cy={-32} r={5.4} fill={deep} />
          <Circle cx={17} cy={-32} r={5.4} fill={deep} />
          <Path d="M0 -4C14 -4 21 6 21 18C21 30 12 36 0 36C-12 36 -21 30 -21 18C-21 6 -14 -4 0 -4Z" fill={body} />
          <Path d="M0 2C10 2 14 10 14 19C14 28 8 33 0 33C-8 33 -14 28 -14 19C-14 10 -10 2 0 2Z" fill={light} />
          <Path d="M0 -39C16 -39 25 -30 25 -18C25 -5 14 2 0 2C-14 2 -25 -5 -25 -18C-25 -30 -16 -39 0 -39Z" fill={body} />
          <Path d="M0 -16C9 -19 17 -15 17 -9C17 -2 9 1 0 1C-9 1 -17 -2 -17 -9C-17 -15 -9 -19 0 -16Z" fill={light} />
          <Circle cx={-12} cy={-21} r={2.9} fill={EYE} />
          <Circle cx={12} cy={-21} r={2.9} fill={EYE} />
          <Ellipse cx={0} cy={-13.4} rx={3.8} ry={2.7} fill={EYE} />
          <Path d="M-5 -8Q-2.5 -4.6 0 -8Q2.5 -4.6 5 -8" stroke={EYE} strokeWidth={1.6} strokeLinecap="round" fill="none" />
          <Path d="M-13 -8L-22 -9M-13 -5L-21 -3M13 -8L22 -9M13 -5L21 -3" stroke={deep} strokeWidth={1.1} strokeLinecap="round" />
          <Path d="M0 27C-9 27 -12 20 -12 15C-8 9 8 9 12 15C12 20 9 27 0 27Z" fill={t('#FFB3A6')} />
          <Path d="M0 26V11.5M-3 26L-7 12.4M3 26L7 12.4" stroke={t('#E98B7E')} strokeWidth={1.3} strokeLinecap="round" />
          <Path d="M-19 8C-14 8 -10 12 -9 18M19 8C14 8 10 12 9 18" stroke={deep} strokeWidth={7} strokeLinecap="round" fill="none" />
        </G>
      );
    }
    case 'frog': {
      const body = t('#8FCB6B');
      const deep = t('#6BAA4C');
      const ring = t('#FF8FA3');
      return (
        <G>
          <Path d="M-14 28C-20 34 -28 34 -32 30M14 28C20 34 28 34 32 30" stroke={deep} strokeWidth={6} strokeLinecap="round" fill="none" />
          <Path d="M0 0C14 0 20 10 20 20C20 32 11 36 0 36C-11 36 -20 32 -20 20C-20 10 -14 0 0 0Z" fill={body} />
          <Path d="M0 8C8 8 12 14 12 22C12 30 7 34 0 34C-7 34 -12 30 -12 22C-12 14 -8 8 0 8Z" fill={t('#E8F4C8')} />
          <Path d="M-32 14C-32 7 -18 3 0 3C18 3 32 7 32 14C32 22 18 27 0 27C-18 27 -32 22 -32 14Z" fill={ring} />
          <Path d="M-24 6.6L-15 4.3L-15 25.4L-25 22.6ZM15 4.3L24 6.6L25 22.6L15 25.4ZM-5 3H5V27H-5Z" fill={t('#FFFFFF')} />
          <Circle cx={-14} cy={-30} r={9} fill={body} />
          <Circle cx={14} cy={-30} r={9} fill={body} />
          <Path d="M0 -32C16 -32 27 -23 27 -11C27 2 15 9 0 9C-15 9 -27 2 -27 -11C-27 -23 -16 -32 0 -32Z" fill={body} />
          <Circle cx={-14} cy={-30} r={5.8} fill={t('#FFFFFF')} />
          <Circle cx={14} cy={-30} r={5.8} fill={t('#FFFFFF')} />
          <Circle cx={-15} cy={-29.6} r={3.4} fill={EYE} />
          <Circle cx={13} cy={-29.6} r={3.4} fill={EYE} />
          <Ellipse cx={-18} cy={-10} rx={4} ry={2.5} fill={t('#F7AFA0')} />
          <Ellipse cx={18} cy={-10} rx={4} ry={2.5} fill={t('#F7AFA0')} />
          <Path d="M-10 -11Q0 -2 10 -11" stroke={EYE} strokeWidth={1.9} strokeLinecap="round" fill="none" />
        </G>
      );
    }
    case 'sub': {
      const body = t('#FFCB52');
      const deep = t('#EFA531');
      const glass = t('#CDEBFA');
      return (
        <G>
          <Path d="M10 -20V-34H0" stroke={deep} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Circle cx={-1} cy={-34} r={3.6} fill={glass} />
          <Path d="M34 0L44 -11C48 -13 49 -9 47 -6L43 0L47 6C49 9 48 13 44 11Z" fill={deep} />
          <Path d="M-10 -14L-6 -24H18L22 -14Z" fill={deep} />
          <Path d="M-16 -17H16C31 -17 38 -8 38 3C38 14 31 23 16 23H-16C-32 23 -42 14 -42 3C-42 -8 -32 -17 -16 -17Z" fill={body} />
          <Path d="M-40 10H36C33 18 26 23 16 23H-16C-28 23 -37 18 -40 10Z" fill={deep} />
          <Circle cx={-18} cy={2} r={14} fill={t('#FFF1C9')} />
          <Circle cx={-18} cy={2} r={11} fill={glass} />
          <Circle cx={-22} cy={1.4} r={2.4} fill={EYE} />
          <Circle cx={-13} cy={1.4} r={2.4} fill={EYE} />
          <Path d="M-20.4 5.2Q-17.5 8 -14.6 5.2" stroke={EYE} strokeWidth={1.5} strokeLinecap="round" fill="none" />
          <Path d="M-26 -4Q-22 -8.6 -17 -7.6" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" fill="none" />
          <Circle cx={8} cy={0} r={6.4} fill={t('#FFF1C9')} />
          <Circle cx={8} cy={0} r={4.4} fill={glass} />
          <Circle cx={24} cy={0} r={6.4} fill={t('#FFF1C9')} />
          <Circle cx={24} cy={0} r={4.4} fill={glass} />
        </G>
      );
    }
    case 'whale': {
      const body = t('#5C97DE');
      const deep = t('#4179C2');
      return (
        <G>
          <Path d="M-14 -24C-14 -31 -20 -34 -25 -31M-14 -24C-14 -32 -8 -36 -3 -32" stroke={t('#A9D4F7')} strokeWidth={3.4} strokeLinecap="round" fill="none" />
          <Circle cx={-27} cy={-26.5} r={1.9} fill={t('#A9D4F7')} />
          <Circle cx={0} cy={-27} r={1.9} fill={t('#A9D4F7')} />
          <Path d="M30 -4C36 -8 38 -14 37 -19C30 -20 25 -25 26 -31C33 -33 38 -29 40 -25C42 -30 47 -32 49 -29C50 -22 46 -18 43 -16C44 -4 38 8 30 12Z" fill={body} />
          <Path d="M-46 4C-46 -14 -30 -22 -10 -22C12 -22 26 -14 36 -4C34 18 16 30 -8 30C-32 30 -46 20 -46 4Z" fill={body} />
          <Path d="M-45 10C-30 16 -2 16 14 20C8 27 0 30 -8 30C-30 30 -43 22 -45 10Z" fill={t('#E6F1FD')} />
          <Path d="M-32 15L-31 24M-22 16.4L-21 28M-12 17L-10 29.6" stroke={t('#BFD9F5')} strokeWidth={1.6} strokeLinecap="round" />
          <Path d="M2 14C14 14 18 24 12 33C2 32 -4 24 -5 16Z" fill={deep} />
          <Circle cx={-33} cy={-1} r={3.2} fill={EYE} />
          <Circle cx={-13} cy={-1} r={3.2} fill={EYE} />
          <Ellipse cx={-39} cy={5} rx={3.2} ry={2} fill={t('#F5A9BE')} />
          <Ellipse cx={-7} cy={5} rx={3.2} ry={2} fill={t('#F5A9BE')} />
          <Path d="M-28 3.6Q-23 8.6 -18 3.6" stroke={EYE} strokeWidth={1.8} strokeLinecap="round" fill="none" />
        </G>
      );
    }
    case 'narwhal': {
      const body = t('#A7A6EC');
      const deep = t('#8380D6');
      return (
        <G>
          <Path d="M32 -2C38 -4 41 -9 40 -14C35 -16 32 -21 34 -25C40 -26 43 -22 44 -19C46 -22 49 -22 50 -19C50 -13 47 -10 45 -8C45 4 40 12 32 14Z" fill={body} />
          <Path d="M-30 -14L-45 -39L-21 -20Z" fill={t('#FFCF4F')} />
          <Path d="M-41 -31L-36 -33M-37 -25L-30 -28M-33.4 -19L-25 -23" stroke={t('#EFA531')} strokeWidth={1.7} strokeLinecap="round" />
          <Path d="M-42 6C-42 -10 -28 -20 -9 -20C14 -20 28 -12 38 -2C36 18 18 30 -6 30C-30 30 -42 20 -42 6Z" fill={body} />
          <Path d="M-41 12C-28 17 -2 17 14 20C8 27 1 30 -6 30C-28 30 -39 22 -41 12Z" fill={t('#F1F0FF')} />
          <Circle cx={10} cy={-10} r={2.8} fill={deep} opacity={0.65} />
          <Circle cx={19} cy={-5} r={2.2} fill={deep} opacity={0.65} />
          <Circle cx={2} cy={-13.4} r={1.9} fill={deep} opacity={0.65} />
          <Circle cx={27} cy={0} r={1.8} fill={deep} opacity={0.65} />
          <Path d="M4 14C16 14 20 24 14 33C4 32 -2 24 -3 16Z" fill={deep} />
          <Circle cx={-30} cy={1} r={3.2} fill={EYE} />
          <Circle cx={-10} cy={1} r={3.2} fill={EYE} />
          <Ellipse cx={-36} cy={7} rx={3.2} ry={2} fill={t('#FFADC6')} />
          <Ellipse cx={-4} cy={7} rx={3.2} ry={2} fill={t('#FFADC6')} />
          <Path d="M-25 5.6Q-20 10.6 -15 5.6" stroke={EYE} strokeWidth={1.8} strokeLinecap="round" fill="none" />
          <Path d={starPath(-43.6, -34.6, 5.6, 2.5)} fill={t('#FF9DBB')} />
        </G>
      );
    }
  }
}

/** 손님 그림. size 는 폭 (높이는 0.8배) */
export function GuestArt({ id, size, dark = false }: { id: GuestId; size: number; dark?: boolean }) {
  const t = (col: string) => (dark ? mix(col, N.bottom, 0.16) : col);
  return (
    <Svg width={size} height={(size * H0) / W0} viewBox={`${-W0 / 2} ${-H0 / 2} ${W0} ${H0}`}>
      <Art id={id} t={t} />
    </Svg>
  );
}

/** 물속에서 살랑살랑: 위아래 + 좌우 + 살짝 갸웃 */
function Drift({ children }: { children: ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const ease = Easing.inOut(Easing.sin);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 2100, easing: ease, useNativeDriver: native }),
        Animated.timing(v, { toValue: 2, duration: 2100, easing: ease, useNativeDriver: native }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v]);
  return (
    <Animated.View
      style={{
        transform: [
          { translateY: v.interpolate({ inputRange: [0, 1, 2], outputRange: [0, -5, 0] }) },
          { translateX: v.interpolate({ inputRange: [0, 0.5, 1, 1.5, 2], outputRange: [0, 2, 0, -2, 0] }) },
          { rotate: v.interpolate({ inputRange: [0, 1, 2], outputRange: ['-2.5deg', '2.5deg', '-2.5deg'] }) },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}

/**
 * 수조에 놀러 온 손님. x·y 는 그림 가운데.
 * enter: 방금 왔으면 오른쪽 바깥에서 헤엄쳐 들어온다
 */
export function GuestSwim({
  id,
  label,
  x,
  y,
  size,
  epic = false,
  dark = false,
  enter = false,
  onPress,
}: {
  id: GuestId;
  label: string;
  x: number;
  y: number;
  size: number;
  epic?: boolean;
  dark?: boolean;
  enter?: boolean;
  onPress: () => void;
}) {
  const v = useRef(new Animated.Value(enter ? 0 : 1)).current;
  useEffect(() => {
    if (!enter) return;
    const a = Animated.timing(v, { toValue: 1, duration: 1500, delay: 350, easing: Easing.out(Easing.cubic), useNativeDriver: native });
    a.start();
    return () => a.stop();
  }, [enter, v]);
  const h = (size * H0) / W0;
  const art = <GuestArt id={id} size={size} dark={dark} />;
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: x - size / 2,
        top: y - h / 2,
        width: size,
        height: h,
        transform: [
          { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [size * 1.9, 0] }) },
          { translateY: v.interpolate({ inputRange: [0, 0.35, 0.7, 1], outputRange: [10, -6, 5, 0] }) },
        ],
      }}
    >
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={8}>
        <Drift>
          {epic ? (
            <Glow w={size} h={h} k={size / 130}>
              {art}
            </Glow>
          ) : (
            art
          )}
        </Drift>
      </Pressable>
    </Animated.View>
  );
}

/** 수조 밖에서 부르는 소리: 벽(또는 물 위)에 붙은 작은 말풍선. 누르면 어떻게 들어오는지 알려 준다 */
export function Knock({ text, label, from = 'right', right, top, onPress }: { text: string; label: string; from?: 'right' | 'top'; right: number; top: number; onPress: () => void }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const beat = (to: number, ms: number) => Animated.timing(v, { toValue: to, duration: ms, easing: Easing.inOut(Easing.quad), useNativeDriver: native });
    // 똑, 똑 … 잠깐 쉬고 다시
    const loop = Animated.loop(Animated.sequence([beat(1, 90), beat(0, 130), beat(1, 90), beat(0, 160), Animated.delay(3200)]));
    const t = setTimeout(() => loop.start(), 1200);
    return () => {
      clearTimeout(t);
      loop.stop();
    };
  }, [v]);
  return (
    <Animated.View style={{ position: 'absolute', right, top, transform: [from === 'top' ? { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, 4] }) } : { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) }] }}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={10}>
        <View style={s.say}>
          <T v="captionStrong" color={c.ink} align="center">
            {text}
          </T>
        </View>
        <View style={[s.tail, from === 'top' ? { top: -4, right: '50%', marginRight: -5 } : { top: '50%', marginTop: -5, right: -4 }]} />
      </Pressable>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  say: { backgroundColor: c.white, borderRadius: 16, paddingHorizontal: 13, paddingVertical: 8, boxShadow: '0 4px 14px rgba(24, 24, 40, 0.10)' },
  tail: { position: 'absolute', width: 10, height: 10, borderRadius: 2, backgroundColor: c.white, transform: [{ rotate: '45deg' }] },
});
