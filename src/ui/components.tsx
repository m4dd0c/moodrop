import { Ionicons } from '@expo/vector-icons';
import { ReactNode, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleProp, StyleSheet, Text, TextProps, View, ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { impact as tap, selection as tick } from './haptics';
import { CROSSFADE_IN, CROSSFADE_OUT, PRESS_SCALE, PRESS_TRANSITION, STATE_TRANSITION } from './motion';
import { useTheme } from './theme';
import { fonts, radius, space } from './tokens';

export function Screen({ children, scroll = true, footer }: { children: ReactNode; scroll?: boolean; footer?: ReactNode }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const body = { paddingTop: space.lg, paddingHorizontal: space.lg, paddingBottom: space.xl, gap: space.md };
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      {/* Opaque cover over the status bar area: content stops here instead of scrolling under the clock and icons. */}
      <View style={{ height: insets.top, backgroundColor: t.bg }} />
      {scroll ? <ScrollView contentContainerStyle={body}>{children}</ScrollView> : <View style={[{ flex: 1 }, body]}>{children}</View>}
      {/* Bottom dock: its own surface with even padding, so actions never press against the content above. */}
      {footer && (
        <View
          style={{
            backgroundColor: t.surface,
            borderTopLeftRadius: radius.lg,
            borderTopRightRadius: radius.lg,
            paddingTop: space.md,
            paddingHorizontal: space.lg,
            paddingBottom: insets.bottom + space.md,
            gap: space.sm,
            shadowColor: t.shadow,
            shadowOpacity: 0.08,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: -4 },
            elevation: 8,
          }}
        >
          {footer}
        </View>
      )}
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


/**
 * Press feedback for anything tappable: feedback on press-in, commit on press-out.
 * A CSS transition on the UI thread, so it keeps running while JS is busy.
 * `style` lays out the touch target; `innerStyle` is the visual that scales.
 */
export function PressableScale({ onPress, disabled, style, innerStyle, children, hitSlop = 8, haptic = 'impact', label }: {
  onPress: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  innerStyle?: StyleProp<ViewStyle>;
  children: ReactNode;
  hitSlop?: number;
  haptic?: 'impact' | 'selection' | 'none';
  label?: string;
}) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={hitSlop}
      pressRetentionOffset={16}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      onPress={() => {
        if (haptic === 'impact') tap();
        else if (haptic === 'selection') tick();
        onPress();
      }}
      style={style}
    >
      <Animated.View
        style={[
          PRESS_TRANSITION,
          innerStyle,
          { transform: [{ scale: pressed && !disabled ? PRESS_SCALE : 1 }] },
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}

export function Button({ label, onPress, variant = 'primary', disabled, loading, compact, style }: {
  label: string; onPress: () => void; variant?: 'primary' | 'soft' | 'danger'; disabled?: boolean; loading?: boolean; compact?: boolean; style?: ViewStyle;
}) {
  const t = useTheme();
  const bg = variant === 'primary' ? t.accent : t.chip;
  const fg = variant === 'primary' ? t.onAccent : variant === 'danger' ? t.accent : t.ink;
  return (
    <PressableScale
      label={label}
      disabled={disabled || loading}
      onPress={onPress}
      style={style}
      innerStyle={[s.button, compact && s.compact, { backgroundColor: bg, opacity: disabled ? 0.4 : loading ? 0.85 : 1 }]}
    >
      {loading && <ActivityIndicator size="small" color={fg} />}
      <Text style={{ fontFamily: fonts.sansMedium, fontSize: compact ? 15 : 16, color: fg }}>{label}</Text>
    </PressableScale>
  );
}

export function Chip({ label, on, onPress, fill }: { label: string; on: boolean; onPress: () => void; fill?: boolean }) {
  const t = useTheme();
  return (
    <PressableScale label={label} haptic="selection" onPress={onPress} style={fill ? { flex: 1 } : undefined} innerStyle={[s.chip, fill && { paddingHorizontal: 4, width: '100%' }, { backgroundColor: on ? t.accent : t.chip }]}>
      {/* Text colour transitions in step with the fill so contrast never dips mid-change. */}
      <Animated.Text
        numberOfLines={1}
        // Option rows (fill) keep one fixed size so every pill matches; stand-alone chips may shrink.
        adjustsFontSizeToFit={!fill}
        minimumFontScale={0.8}
        style={{
          fontFamily: fonts.sansMedium,
          fontSize: fill ? 14 : 15,
          textAlign: 'center',
          color: on ? t.onAccent : t.ink,
          ...STATE_TRANSITION('color'),
        }}
      >
        {label}
      </Animated.Text>
    </PressableScale>
  );
}

/** The transparent border reserves space, so selecting a card (border colour) never shifts layout. */
export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const t = useTheme();
  return (
    <Animated.View
      style={[
        s.card,
        {
          backgroundColor: t.surface,
          shadowColor: t.shadow,
          ...STATE_TRANSITION('borderColor'),
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}

/**
 * Label row with a small "i" and an optional trailing control (e.g. a Switch). The explanation opens
 * underneath the whole row, so the label, "i" and control never move.
 */
export function InfoToggle({ label, trailing, children }: { label: string; trailing?: ReactNode; children: ReactNode }) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <View style={{ gap: space.xs }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
          <Text style={{ fontFamily: fonts.sansMedium, color: t.ink }}>{label}</Text>
          <PressableScale
            label={`About ${label}`}
            haptic="selection"
            hitSlop={14}
            onPress={() => setOpen((v) => !v)}
            innerStyle={{ width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: open ? t.accent : t.muted, alignItems: 'center', justifyContent: 'center', backgroundColor: open ? t.accent : 'transparent' }}
          >
            <Text style={{ fontFamily: fonts.serif, fontSize: 13, lineHeight: 16, color: open ? t.onAccent : t.muted }}>i</Text>
          </PressableScale>
        </View>
        {trailing}
      </View>
      {open && (
        <Animated.View entering={CROSSFADE_IN} exiting={CROSSFADE_OUT}>
          <Body style={{ fontSize: 13 }}>{children}</Body>
        </Animated.View>
      )}
    </View>
  );
}

/** Round icon-only button (44pt target). */
export function IconButton({ icon, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <PressableScale label={label} onPress={onPress} innerStyle={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.chip, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={icon} size={22} color={t.ink} />
    </PressableScale>
  );
}

/** Small uppercase heading that groups related settings. */
export function SectionLabel({ children }: { children: string }) {
  const t = useTheme();
  return <Text style={{ fontFamily: fonts.sansMedium, fontSize: 12, letterSpacing: 1, color: t.muted, textTransform: 'uppercase', marginTop: space.sm }}>{children}</Text>;
}

/** Collapsed-by-default section: keeps rarely needed detail out of the way. */
export function Disclosure({ title, children }: { title: string; children: ReactNode }) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <View>
      <PressableScale label={title} haptic="selection" onPress={() => setOpen((v) => !v)} innerStyle={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 }}>
        <Text style={{ fontFamily: fonts.sansMedium, color: t.ink }}>{title}</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={t.muted} />
      </PressableScale>
      {open && <Animated.View entering={CROSSFADE_IN} exiting={CROSSFADE_OUT} style={{ gap: space.sm, paddingTop: space.xs }}>{children}</Animated.View>}
    </View>
  );
}

/** Label-over-value readout used in compact info cards. */
export function Stat({ label, value }: { label: string; value: string }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', gap: 4 }}>
      <Text style={{ fontFamily: fonts.sansMedium, fontSize: 11, letterSpacing: 0.8, color: t.muted, textTransform: 'uppercase' }}>{label}</Text>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.75}
        style={{ fontFamily: fonts.serif, fontSize: 19, color: t.ink, fontVariant: ['tabular-nums'] }}
      >
        {value}
      </Text>
    </View>
  );
}

/** Equal-width row of option pills (Chip with `fill`). */
export function PillRow({ children }: { children: ReactNode }) {
  return <View style={{ flexDirection: 'row', gap: 6 }}>{children}</View>;
}

export function Row({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap: space.sm, flexWrap: 'wrap' }, style]}>{children}</View>;
}

const s = StyleSheet.create({
  button: { minHeight: 52, paddingHorizontal: space.lg, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10 },
  compact: { minHeight: 44, paddingHorizontal: space.md },
  chip: { minHeight: 44, paddingHorizontal: 18, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  card: { borderRadius: radius.lg, padding: space.md, borderWidth: 2, borderColor: 'transparent', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 3 },
});
