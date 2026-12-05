import { router } from 'expo-router';
import { Linking } from 'react-native';
import { MOCK_BOARDS } from '../src/mock/data';
import { useStore } from '../src/state/store';
import { Body, Button, Card, H1, Screen } from '../src/ui/components';
import { BatteryTips } from './battery';
import { RhythmControls } from './rhythm';

export default function Settings() {
  const { boardIds, disconnect } = useStore();
  const names = MOCK_BOARDS.filter((b) => boardIds.includes(b.id)).map((b) => b.name).join(', ');
  return (
    <Screen footer={<Button label="Back" variant="soft" onPress={() => router.back()} />}>
      <H1>Settings</H1>
      <Card>
        <Body muted={false}>Boards</Body>
        <Body>{names || 'None selected'}</Body>
        <Button label="Change boards" variant="soft" onPress={() => router.push('/boards')} style={{ marginTop: 10 }} />
      </Card>
      <RhythmControls />
      <H1 style={{ fontSize: 22 }}>If changes stop</H1>
      <BatteryTips />
      <Button label="Privacy policy" variant="soft" onPress={() => Linking.openURL('https://example.com/privacy')} />
      <Button label="Disconnect Pinterest" variant="danger" onPress={() => { disconnect(); router.replace('/welcome'); }} />
    </Screen>
  );
}
