import { router } from 'expo-router';
import { Linking, Switch, Text } from 'react-native';
import { useStore } from '../src/state/store';
import { BatterySection } from '../src/ui/BatterySection';
import { Body, Button, Card, H1, Row, Screen, SectionLabel } from '../src/ui/components';
import { useTheme } from '../src/ui/theme';
import { fonts } from '../src/ui/tokens';

// Schedule, boards and "where" live in the Edit sheet on Now showing; this page is for app-level settings only.
export default function Settings() {
  const t = useTheme();
  const { disconnect, haptics, setHaptics } = useStore();
  return (
    <Screen footer={<Button label="Back" variant="soft" onPress={() => router.back()} />}>
      <H1>Settings</H1>

      <SectionLabel>Feel</SectionLabel>
      <Card>
        <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
          <Text style={{ fontFamily: fonts.sansMedium, color: t.ink, flexShrink: 1 }}>Haptic feedback</Text>
          <Switch value={haptics} onValueChange={setHaptics} trackColor={{ true: t.accent }} />
        </Row>
        <Body style={{ fontSize: 13 }}>Small vibrations when you tap, select, or a wallpaper changes.</Body>
      </Card>

      <SectionLabel>Background</SectionLabel>
      <BatterySection />

      <SectionLabel>About</SectionLabel>
      <Button label="Privacy policy" variant="soft" onPress={() => Linking.openURL('https://example.com/privacy')} />

      <SectionLabel>Account</SectionLabel>
      <Button label="Disconnect Pinterest" variant="danger" onPress={async () => { await disconnect(); router.replace('/welcome'); }} />
    </Screen>
  );
}
