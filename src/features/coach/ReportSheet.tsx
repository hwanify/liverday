import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Btn } from '../../ui/Button';
import { Icon } from '../../ui/Icon';
import { Sheet } from '../../ui/Sheet';
import { T } from '../../ui/T';
import { c, r } from '../../ui/tokens';

const REASONS = ['기분이 나빠요', '틀린 말이에요', '위험해 보여요', '그 밖의 이유'];

/** 이상한 AI 답 신고. text 가 있으면 열린다. 루파의 그 답과 이유만 보낸다 */
export function ReportSheet({ text, onClose, onSend }: { text: string | null; onClose: () => void; onSend: (reason: string) => Promise<boolean> }) {
  const [state, setState] = useState<'pick' | 'busy' | 'done' | 'fail'>('pick');
  // 닫히는 동안 내용이 사라지지 않게 마지막 글을 들고 있는다
  const [shown, setShown] = useState('');
  useEffect(() => {
    if (text === null) return;
    setShown(text);
    setState('pick');
  }, [text]);

  async function send(reason: string) {
    if (state === 'busy') return;
    setState('busy');
    setState((await onSend(reason)) ? 'done' : 'fail');
  }

  return (
    <Sheet open={text !== null} onClose={onClose}>
      {state === 'done' ? (
        <>
          <T v="title2" align="center">
            알려 줘서 고마워요
          </T>
          <T v="callout" color={c.ink2} align="center" style={{ marginTop: 6, marginBottom: 20 }}>
            보고 루파의 답을 고칠게요.
          </T>
          <Btn title="닫기" kind="secondary" onPress={onClose} />
        </>
      ) : (
        <>
          <T v="title2">이 답을 신고할까요?</T>
          <View style={s.quote}>
            <T v="callout" color={c.ink2} numberOfLines={4}>
              {shown}
            </T>
          </View>
          <T v="caption" color={c.ink3} style={{ marginTop: 10 }}>
            루파의 이 답과 이유만 보내요. 내가 쓴 말은 보내지 않아요.
          </T>
          <View style={{ gap: 8, marginTop: 14, opacity: state === 'busy' ? 0.5 : 1 }}>
            {REASONS.map((x) => (
              <Pressable key={x} accessibilityRole="button" onPress={() => send(x)} style={({ pressed }) => [s.row, pressed && { backgroundColor: c.line }]}>
                <T v="bodyStrong" style={{ flex: 1 }}>
                  {x}
                </T>
                <Icon name="chevronRight" size={18} color={c.ink3} />
              </Pressable>
            ))}
          </View>
          {state === 'fail' ? (
            <T v="captionStrong" color={c.warmInk} style={{ marginTop: 10 }}>
              보내지 못했어요. 잠시 뒤 다시 눌러 주세요.
            </T>
          ) : null}
        </>
      )}
    </Sheet>
  );
}

const s = StyleSheet.create({
  quote: { marginTop: 12, borderRadius: r.md, backgroundColor: c.fill, padding: 14 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 50, borderRadius: r.md, backgroundColor: c.fill, paddingHorizontal: 16 },
});
