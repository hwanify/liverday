import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../lib/theme';

export function SpeechBubble({ text, sub }: { text: string; sub?: string }) {
  return (
    <View style={s.wrap}>
      <View style={s.bubble}>
        <Text style={s.text}>{text}</Text>
        {sub ? <Text style={s.sub}>{sub}</Text> : null}
      </View>
      <View style={s.tail} />
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { alignItems: 'center', width: '100%' },
  bubble: {
    backgroundColor: '#fff',
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 2,
    borderColor: colors.line,
    maxWidth: '100%',
  },
  text: { fontSize: 16, lineHeight: 23, color: colors.text, fontWeight: '600', textAlign: 'center' },
  sub: { fontSize: 14, lineHeight: 20, color: colors.sub, textAlign: 'center', marginTop: 4 },
  tail: {
    width: 14,
    height: 14,
    backgroundColor: '#fff',
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderColor: colors.line,
    transform: [{ rotate: '45deg' }],
    marginTop: -8,
  },
});
