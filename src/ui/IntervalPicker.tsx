import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { clampInterval, describeInterval, MAX_INTERVAL_MIN, MIN_INTERVAL_MIN } from '../state/interval';
import { Body, Button, Chip, PillRow } from './components';
import { useTheme } from './theme';
import { fonts, radius, space } from './tokens';

// Five quick picks that share one line; anything else goes through Custom.
const PRESETS: { m: number; label: string }[] = [
  { m: 60, label: '1h' }, { m: 180, label: '3h' }, { m: 360, label: '6h' }, { m: 720, label: '12h' }, { m: 1440, label: '24h' },
];
const UNITS = [{ l: 'min', m: 1, start: 15 }, { l: 'hours', m: 60, start: 3 }, { l: 'days', m: 1440, start: 1 }];

const bestUnit = (min: number) => (min % 1440 === 0 ? 2 : min % 60 === 0 ? 1 : 0);

/**
 * Interval control that never grows the page: a one-line value with Custom beside it, five presets
 * below, and a dialog for custom values (instead of extra rows of inputs and unit chips).
 */
export function IntervalPicker({ value, onChange }: { value: number; onChange: (minutes: number) => void }) {
  const t = useTheme();
  const isPreset = PRESETS.some((p) => p.m === value);
  const [dialog, setDialog] = useState(false);

  return (
    <View style={{ gap: space.md }}>
      {/* Value on the left, Custom right beside it: always visible, no scrolling to reach it. */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md }}>
        <View style={{ flex: 1 }}>
          <Body style={{ fontSize: 13 }}>Change every</Body>
          {/* One line, always: it shrinks to fit rather than wrapping. */}
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.6}
            style={{ fontFamily: fonts.serif, fontSize: 36, lineHeight: 42, color: t.accent, fontVariant: ['tabular-nums'] }}
          >
            {describeInterval(value)}
          </Text>
        </View>
        <Chip label="Custom" on={!isPreset} onPress={() => setDialog(true)} />
      </View>

      <PillRow>
        {PRESETS.map((p) => (
          <Chip key={p.m} fill label={p.label} on={value === p.m} onPress={() => onChange(p.m)} />
        ))}
      </PillRow>

      <CustomDialog visible={dialog} initial={value} startFresh={isPreset} onCancel={() => setDialog(false)} onSet={(m) => { onChange(m); setDialog(false); }} />
    </View>
  );
}

function CustomDialog({ visible, initial, startFresh, onCancel, onSet }: {
  visible: boolean; initial: number; startFresh: boolean; onCancel: () => void; onSet: (minutes: number) => void;
}) {
  const t = useTheme();
  const [unit, setUnit] = useState(0);
  const [text, setText] = useState('15');

  // Each time it opens: from a preset start at 15 min; from an existing custom value edit that value.
  useEffect(() => {
    if (!visible) return;
    if (startFresh) { setUnit(0); setText(String(UNITS[0].start)); return; }
    const u = bestUnit(initial);
    setUnit(u);
    setText(String(initial / UNITS[u].m));
  }, [visible, initial, startFresh]);

  const minutes = parseFloat(text.replace(',', '.')) * UNITS[unit].m;
  const valid = Number.isFinite(minutes) && minutes >= MIN_INTERVAL_MIN && minutes <= MAX_INTERVAL_MIN;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <Pressable onPress={onCancel} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center', padding: space.lg }}>
          {/* Inner Pressable swallows taps so touching the card doesn't dismiss it. */}
          <Pressable onPress={() => {}} style={{ width: '100%', maxWidth: 420, backgroundColor: t.surface, borderRadius: radius.lg, padding: space.lg, gap: space.md }}>
            <Text style={{ fontFamily: fonts.serif, fontSize: 24, color: t.ink }}>Custom interval</Text>
            <TextInput
              value={text}
              onChangeText={setText}
              keyboardType="decimal-pad"
              autoFocus
              selectTextOnFocus
              maxLength={6}
              style={{ backgroundColor: t.chip, color: t.ink, borderRadius: radius.md, paddingHorizontal: 18, minHeight: 56, fontFamily: fonts.serif, fontSize: 28, fontVariant: ['tabular-nums'] }}
            />
            <PillRow>
              {UNITS.map((u, i) => (
                <Chip key={u.l} fill label={u.l} on={i === unit} onPress={() => { setUnit(i); setText(String(u.start)); }} />
              ))}
            </PillRow>
            <Body style={{ fontSize: 13, color: text && !valid ? t.accent : t.muted }}>
              {text && !valid ? 'Pick between 15 minutes and 7 days.' : 'From 15 minutes up to 7 days.'}
            </Body>
            <View style={{ flexDirection: 'row', gap: space.sm }}>
              <Button label="Cancel" variant="soft" onPress={onCancel} style={{ flex: 1 }} />
              <Button label="Set" disabled={!valid} onPress={() => onSet(clampInterval(minutes))} style={{ flex: 1 }} />
            </View>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}
