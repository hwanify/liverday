import { useId } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Rect, Stop } from 'react-native-svg';
import { LiverArt, LiverMood } from '../../components/Liver';
import { fonts } from '../../lib/theme';
import { CARD_FOOTER, CARD_H, CARD_W, CardData, CardTheme, RECEIPT_NOTE, STARS, THEMES } from './types';

/**
 * 앱용 자랑 카드. 웹 canvas 판(canvas.ts)과 같은 배치를 1080 기준 좌표로 그린다.
 * width만 주면 비율대로 줄어든다 (view-shot이 1080×1920으로 다시 키움).
 */
export function CardView({ data, mood, width, theme: t = THEMES[0] }: { data: CardData; mood: LiverMood; width: number; theme?: CardTheme }) {
  const gid = `card${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const u = width / CARD_W;
  const height = CARD_H * u;
  // 캔버스의 '글자 기준선' 좌표를 RN 글상자 위쪽 좌표로
  const line = (baseline: number, size: number) => ({
    position: 'absolute' as const,
    left: 0,
    right: 0,
    top: (baseline - size * 1.02 + 6) * u,
    fontSize: size * u,
    lineHeight: size * 1.3 * u,
    textAlign: 'center' as const,
  });
  const rx = 110;
  const ry = 1320;
  const rw = CARD_W - 220;
  const rows: [string, string][] = [
    ['아낀 술값', data.money],
    ['안 마신 소주', data.bottles],
    ['같이 쉰 날', data.restDays],
  ];

  return (
    <View style={{ width, height, overflow: 'hidden' }}>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={t.bg[0]} />
            <Stop offset="0.55" stopColor={t.bg[1]} />
            <Stop offset="1" stopColor={t.bg[2]} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={width} height={height} fill={`url(#${gid})`} />
        {t.stars ? STARS.map(([x, y, r]) => <Circle key={`${x}-${y}`} cx={x * u} cy={y * u} r={r * u} fill="#FFFFFF" opacity={0.7} />) : null}
      </Svg>

      <Text style={[line(170, 44), { fontFamily: fonts.heavy, color: t.accent }]}>간쉬는날</Text>

      <View style={{ position: 'absolute', top: 220 * u, left: (CARD_W - 720) / 2 * u }}>
        <LiverArt mood={mood} size={720 * u} />
      </View>

      <Text style={[line(1150, 300), { fontFamily: fonts.heavy, color: t.ink }]}>
        {data.big}
        <Text style={{ fontSize: 96 * u }}>
          {' '}
          {data.unit}
        </Text>
      </Text>
      <Text style={[line(1240, 52), { fontFamily: fonts.bold, color: t.sub }]}>{data.caption}</Text>

      <View
        style={{
          position: 'absolute',
          left: rx * u,
          top: ry * u,
          width: rw * u,
          height: 460 * u,
          borderRadius: 48 * u,
          backgroundColor: t.receipt,
          boxShadow: `0 ${16 * u}px ${50 * u}px rgba(80, 40, 30, 0.10)`,
        }}
      >
        <Text style={[line(86, 42), { fontFamily: fonts.heavy, color: t.receiptInk }]}>간 영수증</Text>
        <Svg width={rw * u} height={460 * u} style={StyleSheet.absoluteFill} pointerEvents="none">
          {[126, 376].map((y) => (
            <Line
              key={y}
              x1={50 * u}
              x2={(rw - 50) * u}
              y1={y * u}
              y2={y * u}
              stroke={t.dash}
              strokeWidth={3 * u}
              strokeDasharray={`${14 * u} ${12 * u}`}
            />
          ))}
        </Svg>
        {rows.map(([k, v], i) => {
          const base = 196 + i * 70;
          return (
            <View key={k} style={{ position: 'absolute', left: 60 * u, right: 60 * u, top: (base - 46 * 1.02 + 6) * u, flexDirection: 'row', alignItems: 'baseline' }}>
              <Text style={{ flex: 1, fontFamily: fonts.regular, fontSize: 40 * u, lineHeight: 46 * 1.3 * u, color: t.receiptSub }}>{k}</Text>
              <Text style={{ fontFamily: fonts.heavy, fontSize: 46 * u, lineHeight: 46 * 1.3 * u, color: i === 0 ? t.money : t.receiptInk }}>{v}</Text>
            </View>
          );
        })}
        <Text style={[line(428, 32), { fontFamily: fonts.regular, color: t.receiptSub }]}>{RECEIPT_NOTE}</Text>
      </View>

      <Text style={[line(1860, 32), { fontFamily: fonts.bold, color: t.footer }]}>{CARD_FOOTER}</Text>
    </View>
  );
}
