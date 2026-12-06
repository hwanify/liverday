import { useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { colors, fonts } from '../lib/theme';

export type Bar = { key: string; label: string; value: number; readout: string };

/** 막대 하나짜리 시리즈. 누르면 위 줄에 값이 나온다(폰용 툴팁) */
export function BarChart({
  bars,
  max,
  color,
  height = 128,
  initial = null,
  hint,
}: {
  bars: Bar[];
  max: number;
  color: string;
  height?: number;
  initial?: number | null;
  hint: string;
}) {
  const [sel, setSel] = useState<number | null>(initial);
  const plot = height - 22;
  const top = Math.max(1, max);
  return (
    <View>
      <Text style={s.readout}>{sel != null ? bars[sel].readout : hint}</Text>
      <View style={{ height, marginTop: 8 }}>
        <View style={[s.grid, { bottom: 0 }]} />
        <View style={[s.grid, s.gridSoft, { bottom: plot }]} />
        <View style={s.barsRow}>
          {bars.map((b, i) => {
            const on = sel === null || sel === i;
            const h = b.value > 0 ? Math.max(4, (b.value / top) * plot) : 0;
            return (
              <Pressable
                key={b.key}
                accessibilityRole="button"
                accessibilityLabel={b.readout}
                onPress={() => setSel(sel === i ? null : i)}
                style={s.col}
              >
                <Text style={[s.val, !on && { color: colors.faint }]}>{b.value}</Text>
                <View style={[s.bar, { height: h, backgroundColor: color, opacity: on ? 1 : 0.35 }]} />
              </Pressable>
            );
          })}
        </View>
      </View>
      <View style={s.labels}>
        {bars.map((b, i) => (
          <Text key={b.key} style={[s.label, sel === i && { color: colors.ink, fontFamily: fonts.bold }]}>
            {b.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

export type Point = { x: number; y: number; readout: string };

/** 누적 선 그래프 (선 2px + 옅은 면). x는 0~xMax, 누르면 그 날 값 */
export function AreaChart({
  points,
  xMax,
  color,
  height = 140,
  xLabels,
  hint,
}: {
  points: Point[];
  xMax: number;
  color: string;
  height?: number;
  xLabels: string[];
  hint: string;
}) {
  const [w, setW] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const pad = 8;
  const yMax = Math.max(1, ...points.map((p) => p.y));
  const X = (x: number) => pad + (x / Math.max(1, xMax)) * (w - pad * 2);
  const Y = (y: number) => height - 2 - (y / yMax) * (height - 18);
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)} ${Y(p.y).toFixed(1)}`).join('');
  const area = points.length ? `${line}L${X(points[points.length - 1].x).toFixed(1)} ${height - 2}L${X(points[0].x).toFixed(1)} ${height - 2}Z` : '';
  const shown = sel ?? points.length - 1;
  const p = points[shown];

  return (
    <View>
      <Text style={s.readout}>{p ? p.readout : hint}</Text>
      <View style={{ height, marginTop: 8 }} onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}>
        {w > 0 ? (
          <Svg width={w} height={height}>
            <Line x1={0} x2={w} y1={height - 1} y2={height - 1} stroke={colors.line} strokeWidth={1.5} />
            {points.length > 1 ? <Path d={area} fill={color} opacity={0.12} /> : null}
            {points.length > 1 ? <Path d={line} stroke={color} strokeWidth={2.4} fill="none" strokeLinejoin="round" strokeLinecap="round" /> : null}
            {p ? <Line x1={X(p.x)} x2={X(p.x)} y1={Y(p.y)} y2={height - 2} stroke={colors.faint} strokeWidth={1} strokeDasharray="3 3" /> : null}
            {p ? <Circle cx={X(p.x)} cy={Y(p.y)} r={6} fill={color} stroke={colors.card} strokeWidth={2.5} /> : null}
          </Svg>
        ) : null}
        <View style={StyleSheet.absoluteFill}>
          <View style={{ flexDirection: 'row', flex: 1, paddingHorizontal: pad }}>
            {Array.from({ length: xMax + 1 }).map((_, x) => {
              const i = points.findIndex((pt) => pt.x === x);
              return (
                <Pressable
                  key={x}
                  disabled={i < 0}
                  accessibilityLabel={i >= 0 ? points[i].readout : undefined}
                  onPress={() => setSel(i)}
                  style={{ flex: 1 }}
                />
              );
            })}
          </View>
        </View>
      </View>
      <View style={[s.labels, { justifyContent: 'space-between' }]}>
        {xLabels.map((l) => (
          <Text key={l} style={[s.label, { flex: 0 }]}>
            {l}
          </Text>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  readout: { fontFamily: fonts.bold, fontSize: 14, color: colors.ink, minHeight: 20 },
  grid: { position: 'absolute', left: 0, right: 0, height: 1.5, backgroundColor: colors.line },
  gridSoft: { height: 1, opacity: 0.6 },
  barsRow: { flex: 1, flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  col: { flex: 1, height: '100%', justifyContent: 'flex-end', alignItems: 'center' },
  val: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.sub, marginBottom: 4 },
  bar: { width: '58%', maxWidth: 30, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  labels: { flexDirection: 'row', gap: 6, marginTop: 6 },
  label: { flex: 1, textAlign: 'center', fontFamily: fonts.regular, fontSize: 12, color: colors.sub },
});
