import { router } from 'expo-router';
import { useState } from 'react';
import { Switch, Text, TextInput } from 'react-native';
import type { WallpaperTarget } from '../modules/wallpaper-engine';
import { MAX_INTERVAL_MIN, MIN_INTERVAL_MIN, useStore } from '../src/state/store';
import { Body, Button, Chip, H1, Row, Screen } from '../src/ui/components';
import { fonts } from '../src/ui/tokens';
import { useTheme } from '../src/ui/theme';

const PRESETS = [60, 180, 360, 720, 1440]; // minutes
const UNITS = [{ l: 'min', m: 1 }, { l: 'hours', m: 60 }, { l: 'days', m: 1440 }];

export function describeInterval(min: number): string {
  if (min % 1440 === 0) return `${min / 1440} ${min === 1440 ? 'day' : 'days'}`;
  if (min % 60 === 0) return `${min / 60} ${min === 60 ? 'hour' : 'hours'}`;
  if (min > 60) return `${Math.floor(min / 60)}h ${min % 60}m`;
  return `${min} min`;
}
const TARGETS: { v: WallpaperTarget; l: string }[] = [{ v: 'home', l: 'Home' }, { v: 'lock', l: 'Lock' }, { v: 'both', l: 'Both' }];

export function RhythmControls() {
  const t = useTheme();
  const { intervalMinutes, setIntervalMinutes, target, setTarget, wifiOnly, setWifiOnly } = useStore();
  const isPreset = PRESETS.includes(intervalMinutes);
  const [custom, setCustom] = useState(!isPreset);
  const [unit, setUnit] = useState(intervalMinutes % 1440 === 0 ? 2 : intervalMinutes % 60 === 0 ? 1 : 0);
  const [text, setText] = useState(String(intervalMinutes / UNITS[unit].m));

  const commit = (raw: string, u: number) => {
    const n = parseFloat(raw.replace(',', '.'));
    if (Number.isFinite(n) && n > 0) setIntervalMinutes(n * UNITS[u].m);
  };
  const outOfRange = (() => {
    const n = parseFloat(text.replace(',', '.')) * UNITS[unit].m;
    return Number.isFinite(n) && (n < MIN_INTERVAL_MIN || n > MAX_INTERVAL_MIN);
  })();

  return (
    <>
      <H1>
        Change every <Text style={{ color: t.accent }}>{describeInterval(intervalMinutes)}</Text>
      </H1>
      <Row>
        {PRESETS.map((m) => (
          <Chip key={m} label={`${m / 60}h`} on={!custom && m === intervalMinutes}
            onPress={() => { setCustom(false); setIntervalMinutes(m); }} />
        ))}
        <Chip label="Custom" on={custom} onPress={() => { setCustom(true); setText(String(intervalMinutes / UNITS[unit].m)); }} />
      </Row>
      {custom && (
        <>
          <Row>
            <TextInput
              value={text}
              onChangeText={(v) => { setText(v); commit(v, unit); }}
              keyboardType="decimal-pad"
              maxLength={6}
              style={{ minWidth: 90, backgroundColor: t.chip, color: t.ink, borderRadius: 20, paddingHorizontal: 18, paddingVertical: 10, fontFamily: fonts.sansMedium, fontSize: 16 }}
            />
            {UNITS.map((u, i) => (
              <Chip key={u.l} label={u.l} on={i === unit} onPress={() => { setUnit(i); commit(text, i); }} />
            ))}
          </Row>
          <Body style={{ fontSize: 13, color: outOfRange ? t.accent : t.muted }}>
            {outOfRange ? 'Pick between 15 minutes and 7 days.' : 'From 15 minutes up to 7 days.'}
          </Body>
        </>
      )}
      <Body>Where</Body>
      <Row>{TARGETS.map((x) => <Chip key={x.v} label={x.l} on={x.v === target} onPress={() => setTarget(x.v)} />)}</Row>
      <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
        <Text style={{ fontFamily: fonts.sansMedium, color: t.ink }}>Wi-Fi only</Text>
        <Switch value={wifiOnly} onValueChange={setWifiOnly} trackColor={{ true: t.accent }} />
      </Row>
      <Body style={{ fontSize: 13 }}>Android may shift timing by a few minutes to save battery.</Body>
    </>
  );
}

export default function Rhythm() {
  return (
    <Screen footer={<Button label="Continue" onPress={() => router.replace('/battery')} />}>
      <RhythmControls />
    </Screen>
  );
}
