import { router } from 'expo-router';
import { Switch } from 'react-native';
import type { WallpaperTarget } from '../modules/wallpaper-engine';
import { useStore } from '../src/state/store';
import { Body, Button, Chip, H1, InfoToggle, PillRow, Screen, SectionLabel } from '../src/ui/components';
import { BatterySection } from '../src/ui/BatterySection';
import { IntervalPicker } from '../src/ui/IntervalPicker';
import { useTheme } from '../src/ui/theme';


const TARGETS: { v: WallpaperTarget; l: string }[] = [{ v: 'home', l: 'Home' }, { v: 'lock', l: 'Lock' }, { v: 'both', l: 'Both' }];

/** Schedule: how often the wallpaper changes. */
export function IntervalControls() {
  const { intervalMinutes, setIntervalMinutes } = useStore();
  return <IntervalPicker value={intervalMinutes} onChange={setIntervalMinutes} />;
}

/** Where the wallpaper is applied, and the Wi-Fi rule. */
export function DeliveryControls({ showLabel = true }: { showLabel?: boolean }) {
  const t = useTheme();
  const { target, setTarget, wifiOnly, setWifiOnly } = useStore();
  return (
    <>
      {showLabel && <Body>Where</Body>}
      <PillRow>{TARGETS.map((x) => <Chip key={x.v} fill label={x.l} on={x.v === target} onPress={() => setTarget(x.v)} />)}</PillRow>
      <InfoToggle label="Wi-Fi only" trailing={<Switch value={wifiOnly} onValueChange={setWifiOnly} trackColor={{ true: t.accent }} />}>
        Moodrop only changes your wallpaper while you're on Wi-Fi, so it never uses mobile data. If Wi-Fi isn't available at the scheduled time, the change waits until it is.
      </InfoToggle>
      <Body style={{ fontSize: 13 }}>Android may shift timing by a few minutes to save battery.</Body>
    </>
  );
}

/** Everything together (first-run setup and Settings). */
export function RhythmControls() {
  return (
    <>
      <IntervalControls />
      <DeliveryControls />
    </>
  );
}

/** First-run setup: rhythm and background access on one page, then straight into the app. */
export default function Rhythm() {
  const start = useStore((s) => s.start);
  return (
    <Screen footer={<Button label="Start Moodrop" onPress={async () => { await start(); router.replace('/home'); }} />}>
      <H1>Set your rhythm</H1>
      <RhythmControls />
      <SectionLabel>Background</SectionLabel>
      <Body style={{ fontSize: 13 }}>Some phones pause background apps to save battery. Allow Moodrop to run in the background so your wallpaper changes on time.</Body>
      <BatterySection />
    </Screen>
  );
}
