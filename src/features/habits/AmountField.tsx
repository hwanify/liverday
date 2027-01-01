import { ComponentRef, useRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { digits, duration } from '../../core/format';
import { FONT_CAP } from '../../ui/fontScale';
import { T } from '../../ui/T';
import { c, f } from '../../ui/tokens';

const MONEY = [3000, 5000, 10000, 20000];
const MINUTES = [30, 60, 120, 180];
export const MAX_MONEY = 1_000_000;
export const MAX_MINUTES = 24 * 60;

const short = (n: number) => (n >= 10000 ? `${n / 10000}만` : `${n / 1000}천`);

/** 하루에 쓰던 돈(원) 또는 시간(분) 입력 + 자주 쓰는 값 */
export function AmountField({
  name,
  unit,
  value,
  onChange,
}: {
  name: string;
  unit: 'money' | 'time';
  value: number;
  onChange: (n: number) => void;
}) {
  const max = unit === 'money' ? MAX_MONEY : MAX_MINUTES;
  const shown = value ? value.toLocaleString('ko-KR') : '';
  const presets = unit === 'money' ? MONEY : MINUTES;
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  return (
    <View>
      <T v="calloutStrong" color={c.ink2}>
        {name}
      </T>
      {/* 줄 어디를 눌러도 입력칸으로 */}
      <Pressable accessible={false} onPress={() => input.current?.focus()} style={s.inputRow}>
        {/* 숫자 바로 뒤에 '원'이 붙게: 같은 글씨의 안 보이는 글자가 폭을 정하고, 입력칸은 그 위에 겹친다.
            폭을 글자 수로 어림하면 폰마다 글자 폭이 달라 '6,0…'처럼 잘린다 */}
        <View style={s.box}>
          <Text maxFontSizeMultiplier={FONT_CAP} numberOfLines={1} aria-hidden importantForAccessibility="no" accessibilityElementsHidden style={[s.digits, s.ghost]}>
            {shown || '0'}
          </Text>
          <TextInput
            maxFontSizeMultiplier={FONT_CAP}
            ref={input}
            value={shown}
            onChangeText={(t) => onChange(Math.min(max, digits(t)))}
            keyboardType="number-pad"
            placeholder="0"
            placeholderTextColor={c.mute}
            accessibilityLabel={`${name} 하루 ${unit === 'money' ? '금액(원)' : '시간(분)'}`}
            style={[s.digits, s.input]}
            maxLength={9}
          />
        </View>
        <T v="title1">
          {unit === 'money' ? '원' : '분'}
        </T>
      </Pressable>
      {unit === 'time' && value >= 60 && !presets.includes(value) ? (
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
              style={s.preset}
              hitSlop={4}
            >
              <T v="body" color={on ? c.ink : c.ink3} style={on ? { fontFamily: f.semibold } : null}>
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
  inputRow: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1.5, borderBottomColor: c.ink, paddingBottom: 2 },
  box: { height: 54, justifyContent: 'center' },
  digits: { fontFamily: f.bold, fontSize: 36, letterSpacing: -0.8, color: c.ink },
  // 오른쪽 여유: 커서 자리 + 폰마다 조금씩 다른 글자 폭
  ghost: { opacity: 0, paddingRight: 8 },
  input: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, padding: 0, minWidth: 0, outlineStyle: 'none' } as object,
  presets: { flexDirection: 'row', marginTop: 4, marginHorizontal: -11, flexWrap: 'wrap' },
  preset: { height: 44, justifyContent: 'center', paddingHorizontal: 11 },
});
