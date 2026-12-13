import { router } from 'expo-router';
import { useStore } from '../src/state/store';
import { Body, Button, Card, H1, Screen } from '../src/ui/components';

export const BATTERY_TIPS = [
  ['Samsung', 'Settings → Battery → Background usage limits → remove Moodrop from "Sleeping apps".'],
  ['Xiaomi / Redmi', 'Settings → Apps → Moodrop → Battery saver → No restrictions. Also enable Autostart.'],
  ['OnePlus / Oppo / Realme', 'Settings → Battery → Moodrop → Allow background activity.'],
  ['Pixel / others', 'Settings → Apps → Moodrop → Battery → Unrestricted.'],
];

export function BatteryTips() {
  return <>{BATTERY_TIPS.map(([name, tip]) => (
    <Card key={name}><Body muted={false} style={{ fontWeight: '600' }}>{name}</Body><Body>{tip}</Body></Card>
  ))}</>;
}

export default function Battery() {
  const start = useStore((s) => s.start);
  return (
    <Screen footer={<Button label="Start Moodrop" onPress={async () => { await start(); router.replace('/home'); }} />}>
      <H1>One last thing</H1>
      <Body>Some phones stop background apps to save battery. If your wallpaper stops changing, allow Moodrop to run in the background:</Body>
      <BatteryTips />
    </Screen>
  );
}
