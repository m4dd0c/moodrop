import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import { AppState, Text, View } from 'react-native';
import { WallpaperEngine } from '../../modules/wallpaper-engine';
import { Body, Button, Card, Disclosure } from './components';
import { useTheme } from './theme';
import { fonts, space } from './tokens';

const TIPS = [
  ['Samsung', 'Settings → Battery → Background usage limits → remove Moodrop from "Sleeping apps".'],
  ['Xiaomi / Redmi', 'Settings → Apps → Moodrop → Battery saver → No restrictions. Also enable Autostart.'],
  ['OnePlus / Oppo / Realme', 'Settings → Battery → Moodrop → Allow background activity.'],
  ['Pixel / others', 'Settings → Apps → Moodrop → Battery → Unrestricted.'],
];

/** Live battery status with a one-tap shortcut to the right system screen. */
export function BatteryAccess() {
  const t = useTheme();
  const [ok, setOk] = useState<boolean | null>(null);
  const check = useCallback(() => { WallpaperEngine.isBatteryUnrestricted().then(setOk).catch(() => setOk(null)); }, []);

  // Re-check when the user comes back from the system screen.
  useEffect(() => {
    check();
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') check(); });
    return () => sub.remove();
  }, [check]);

  return (
    <Card style={{ gap: space.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
        <Ionicons name={ok ? 'checkmark-circle' : 'alert-circle-outline'} size={22} color={ok ? t.accent : t.muted} />
        <Text style={{ fontFamily: fonts.sansMedium, color: t.ink, flexShrink: 1 }}>
          {ok === null ? 'Background activity' : ok ? 'Running unrestricted' : 'Battery-optimized'}
        </Text>
      </View>
      <Body style={{ fontSize: 13 }}>
        {ok
          ? 'Moodrop can change your wallpaper on schedule, even when the app is closed.'
          : 'Your phone may delay or skip wallpaper changes to save battery. Allow background activity to keep the schedule on time.'}
      </Body>
      <Button
        label={ok ? 'Review battery settings' : 'Allow background activity'}
        variant={ok ? 'soft' : 'primary'}
        onPress={() => { WallpaperEngine.openBatterySettings().catch(() => {}); }}
      />
    </Card>
  );
}

/** Status card plus collapsed, phone-specific tips. */
export function BatterySection() {
  return (
    <>
      <BatteryAccess />
      <Disclosure title="Tips for your phone">
        {TIPS.map(([name, tip]) => (
          <View key={name}>
            <Body muted={false} style={{ fontFamily: fonts.sansMedium }}>{name}</Body>
            <Body style={{ fontSize: 13 }}>{tip}</Body>
          </View>
        ))}
      </Disclosure>
    </>
  );
}
