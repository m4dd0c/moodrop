import { router, useLocalSearchParams } from 'expo-router';
import { Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../src/state/store';
import { Body, Button, H1 } from '../src/ui/components';
import { useTheme } from '../src/ui/theme';
import { radius, space } from '../src/ui/tokens';

// Explicit sizes: a "fit to contents" sheet needs content with a real height.
const PREVIEW_W = 150;
const PREVIEW_H = Math.round(PREVIEW_W * (19.5 / 9));

export default function PinSheet() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const pin = useStore((s) => s.history.find((p) => p.id === id));
  const { busy, setPin } = useStore();

  const apply = async () => {
    if (!pin) return;
    await setPin(pin.id);
    if (!useStore.getState().error) router.back();
  };

  return (
    <View style={{ backgroundColor: t.bg, alignItems: 'center', gap: space.md, padding: space.lg, paddingTop: space.xl, paddingBottom: insets.bottom + space.lg }}>
      <H1 style={{ fontSize: 24, textAlign: 'center' }}>Use this wallpaper again?</H1>
      {pin ? (
        <Image source={{ uri: pin.imageUrl }} style={{ width: PREVIEW_W, height: PREVIEW_H, borderRadius: radius.md, backgroundColor: t.chip }} />
      ) : (
        <Body>This wallpaper is no longer in your recent list.</Body>
      )}
      <View style={{ alignSelf: 'stretch', gap: space.sm }}>
        <Button label={busy === 'change' ? 'Setting…' : 'Set as wallpaper'} loading={busy === 'change'} disabled={!pin} onPress={apply} />
        <Button label="Cancel" variant="soft" disabled={busy === 'change'} onPress={() => router.back()} />
      </View>
    </View>
  );
}
