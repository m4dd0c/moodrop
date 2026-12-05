import { router } from 'expo-router';
import { Switch, Text } from 'react-native';
import type { WallpaperTarget } from '../modules/wallpaper-engine';
import { useStore } from '../src/state/store';
import { Body, Button, Chip, H1, Row, Screen } from '../src/ui/components';
import { fonts } from '../src/ui/tokens';
import { useTheme } from '../src/ui/theme';

const HOURS = [1, 3, 6, 12, 24];
const TARGETS: { v: WallpaperTarget; l: string }[] = [{ v: 'home', l: 'Home' }, { v: 'lock', l: 'Lock' }, { v: 'both', l: 'Both' }];

export function RhythmControls() {
  const t = useTheme();
  const { intervalHours, setInterval, target, setTarget, wifiOnly, setWifiOnly } = useStore();
  return (
    <>
      <H1>
        Change every <Text style={{ color: t.accent }}>{intervalHours} {intervalHours === 1 ? 'hour' : 'hours'}</Text>
      </H1>
      <Row>{HOURS.map((h) => <Chip key={h} label={`${h}h`} on={h === intervalHours} onPress={() => setInterval(h)} />)}</Row>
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
