import React, { useRef, useEffect } from 'react';
import { Animated, ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
export const green = '#194E3E', cream = '#FAF8F1', ink = '#192F27', muted = '#52685D';
export const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: cream },
  wrap: { padding: 18, gap: 14, width: '100%', maxWidth: 860, alignSelf: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  box: { backgroundColor: 'white', borderRadius: 22, padding: 16, gap: 12 },
  h: { fontSize: 32, fontWeight: '800', letterSpacing: -1, color: ink },
  sub: { fontSize: 19, fontWeight: '700', color: ink },
  tag: { fontSize: 12, fontWeight: '800', letterSpacing: 2, color: green },
  body: { color: muted, fontSize: 16, lineHeight: 24 },
  input: { backgroundColor: 'white', borderWidth: 1, borderColor: '#CEDAD1', borderRadius: 16, color: ink, fontSize: 16, padding: 14 },
  image: { width: '100%', aspectRatio: 1.45, backgroundColor: '#DBE9DC', borderRadius: 18 }
});
type ButtonProps = { title: string; onPress: () => void; light?: boolean; };
export function Button({ title, onPress, light }: ButtonProps) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1, backgroundColor: light ? '#E4EEE5' : green, borderRadius: 26, paddingHorizontal: 16, paddingVertical: 13 })}>
    <Text style={{ fontSize: 15, fontWeight: '700', textAlign: 'center', color: light ? green : 'white' }}>{title}</Text></Pressable>;
}
export function Message({ busy, text, retry }: { busy?: boolean; text: string; retry?: () => void; }) {
  return <View style={{ padding: 28, gap: 14, alignItems: 'center', justifyContent: 'center', flex: 1 }}>
    {busy ? <ActivityIndicator size="large" color={green} /> : <><Text style={[s.body, { textAlign: 'center' }]}>{text}</Text>{retry && <Button title="Повторить" onPress={retry} />}</>}
  </View>;
}
export function Fade({ children }: React.PropsWithChildren) {
  const value = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.timing(value, { toValue: 1, duration: 320, useNativeDriver: true }); a.start(); return () => a.stop(); }, [value]);
  return <Animated.View style={{ opacity: value, transform: [{ translateY: value.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }}>{children}</Animated.View>;
}
