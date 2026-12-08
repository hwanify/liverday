import { ComponentRef, useRef } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { digits, duration } from '../../core/format';
import type { HabitKind } from '../../core/habits';
import type { Buddy } from '../../ui/buddy';
import { Face } from '../../ui/Face';
import { Icon } from '../../ui/Icon';
import { T } from '../../ui/T';
import { c, f, r } from '../../ui/tokens';

const MONEY = [3000, 5000, 10000, 20000];
const MINUTES = [30, 60, 120, 180];
export const MAX_MONEY = 1_000_000;
export const MAX_MINUTES = 24 * 60;

const short = (n: number) => (n >= 10000 ? `${n / 10000}만` : `${n / 1000}천`);

/** 숫자 바로 뒤에 '원'이 붙도록 입력칸 폭을 글자 수에 맞춘다 (Pretendard Bold 30 기준) */
function inputWidth(text: string): number {
  const digits = text.replace(/[^0-9]/g, '').length || 1;
  const commas = (text.match(/,/g) ?? []).length;
  return Math.round(digits * 18.6 + commas * 7.5 + 8);
}

/** 하루에 쓰던 돈(원) 또는 시간(분) 입력 + 자주 쓰는 값 */
export function AmountField({
  kind,
  name,
  unit,
  value,
  onChange,
  buddy,
}: {
  kind: HabitKind;
  name: string;
  unit: 'money' | 'time';
  value: number;
  onChange: (n: number) => void;
  /** 같이 하는 우파 (있으면 얼굴과 그 친구 바탕색) */
  buddy?: Buddy;
}) {
  const max = unit === 'money' ? MAX_MONEY : MAX_MINUTES;
  const shown = value ? value.toLocaleString('ko-KR') : '';
  const presets = unit === 'money' ? MONEY : MINUTES;
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  return (
    <View style={[s.box, buddy ? { backgroundColor: buddy.tint } : null]}>
      <View style={s.head}>
        {buddy ? <Face buddy={buddy} size={26} /> : <Icon name={kind} size={20} color={c.ink2} />}
        <T v="calloutStrong" color={c.ink2}>
          {name} · 하루에 {unit === 'money' ? '쓰던 돈' : '쓰던 시간'}
        </T>
      </View>
      {/* 줄 어디를 눌러도 입력칸으로 */}
      <Pressable accessible={false} onPress={() => input.current?.focus()} style={s.inputRow}>
        <TextInput
          ref={input}
          value={shown}
          onChangeText={(t) => onChange(Math.min(max, digits(t)))}
          keyboardType="number-pad"
          placeholder="0"
          placeholderTextColor={c.mute}
          accessibilityLabel={`${name} 하루 ${unit === 'money' ? '금액(원)' : '시간(분)'}`}
          style={[s.input, { width: inputWidth(shown) }]}
          maxLength={9}
        />
        <T v="title2" color={c.ink2}>
          {unit === 'money' ? '원' : '분'}
        </T>
      </Pressable>
      {unit === 'time' && value >= 60 ? (
        <T v="caption" color={c.ink3} style={{ marginTop: 2 }}>
          {duration(value)}
        </T>
      ) : null}
      <View style={s.presets}>
        {presets.map((p) => {
          const on = p === value;
          return (
            <Pressable
              key={p}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => onChange(p)}
              style={[s.preset, on && { backgroundColor: c.ink }]}
            >
              <T v="captionStrong" color={on ? c.white : c.ink2}>
                {unit === 'money' ? `${short(p)}원` : duration(p)}
              </T>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  box: { borderRadius: r.lg, backgroundColor: c.band, padding: 18 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
  input: {
    fontFamily: f.bold,
    fontSize: 30,
    letterSpacing: -0.6,
    color: c.ink,
    paddingVertical: 4,
    minWidth: 0,
    outlineStyle: 'none',
  } as object,
  presets: { flexDirection: 'row', gap: 6, marginTop: 12, flexWrap: 'wrap' },
  preset: { height: 32, paddingHorizontal: 12, borderRadius: r.pill, backgroundColor: c.white, alignItems: 'center', justifyContent: 'center' },
});
