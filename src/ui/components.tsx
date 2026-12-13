import * as Haptics from 'expo-haptics';
import { ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextProps, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, radius, space } from './tokens';
import { useTheme } from './theme';

export function Screen({ children, scroll = true, footer }: { children: ReactNode; scroll?: boolean; footer?: ReactNode }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const body = { paddingTop: insets.top + space.lg, paddingHorizontal: space.lg, paddingBottom: space.xl, gap: space.md };
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      {scroll ? <ScrollView contentContainerStyle={body}>{children}</ScrollView> : <View style={[{ flex: 1 }, body]}>{children}</View>}
      {footer && <View style={{ paddingHorizontal: space.lg, paddingBottom: insets.bottom + space.md, gap: space.sm }}>{footer}</View>}
    </View>
  );
}

export function H1({ children, style, ...p }: TextProps) {
  const t = useTheme();
  return <Text {...p} style={[{ fontFamily: fonts.serif, fontSize: 34, lineHeight: 40, color: t.ink }, style]}>{children}</Text>;
}
export function Body({ children, style, muted = true, ...p }: TextProps & { muted?: boolean }) {
  const t = useTheme();
  return <Text {...p} style={[{ fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, color: muted ? t.muted : t.ink }, style]}>{children}</Text>;
}

const tap = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

export function Button({ label, onPress, variant = 'primary', disabled, loading, style }: {
  label: string; onPress: () => void; variant?: 'primary' | 'soft' | 'danger'; disabled?: boolean; loading?: boolean; style?: ViewStyle;
}) {
  const t = useTheme();
  const bg = variant === 'primary' ? t.accent : t.chip;
  const fg = variant === 'primary' ? t.onAccent : variant === 'danger' ? t.accent : t.ink;
  return (
    <Pressable
      disabled={disabled || loading}
      onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => [s.button, { backgroundColor: bg, opacity: disabled ? 0.4 : pressed || loading ? 0.85 : 1, flexDirection: 'row', gap: 10 }, style]}
    >
      {loading && <ActivityIndicator size="small" color={fg} />}
      <Text style={{ fontFamily: fonts.sansMedium, fontSize: 16, color: fg }}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={() => { tap(); onPress(); }} style={[s.chip, { backgroundColor: on ? t.accent : t.chip }]}>
      <Text style={{ fontFamily: fonts.sansMedium, color: on ? t.onAccent : t.ink }}>{label}</Text>
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const t = useTheme();
  return <View style={[s.card, { backgroundColor: t.surface, shadowColor: t.shadow }, style]}>{children}</View>;
}

export function Row({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap: space.sm, flexWrap: 'wrap' }, style]}>{children}</View>;
}

const s = StyleSheet.create({
  button: { paddingVertical: 15, paddingHorizontal: space.lg, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  chip: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: radius.pill },
  card: { borderRadius: radius.lg, padding: space.md, shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 3 },
});
