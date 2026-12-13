import { router } from 'expo-router';
import { Image, View } from 'react-native';
import { useStore } from '../src/state/store';
import { Body, Button, H1, Screen } from '../src/ui/components';
import { radius } from '../src/ui/tokens';

const cards = [
  { seed: 'w1', rot: '-8deg', dx: -60 },
  { seed: 'w2', rot: '3deg', dx: 0 },
  { seed: 'w3', rot: '10deg', dx: 60 },
];

export default function Welcome() {
  const { connect, error, useSampleData, connectWithDevToken } = useStore();
  return (
    <Screen
      scroll={false}
      footer={
        <>
          {error && <Body style={{ textAlign: 'center' }}>{error}</Body>}
          <Button label="Connect Pinterest" onPress={async () => { await connect(); if (useStore.getState().connected) router.replace('/boards'); }} />
          {__DEV__ && <Button label="Use dev token (dev)" variant="soft" onPress={async () => { await connectWithDevToken(); if (useStore.getState().connected) router.replace('/boards'); }} />}
          {__DEV__ && <Button label="Use sample data (dev)" variant="soft" onPress={() => { useSampleData(); router.replace('/boards'); }} />}
        </>
      }
    >
      <View style={{ height: 300, alignItems: 'center', justifyContent: 'center' }}>
        {cards.map((c) => (
          <Image
            key={c.seed}
            source={{ uri: `https://picsum.photos/seed/${c.seed}/300/420` }}
            style={{ position: 'absolute', width: 150, height: 210, borderRadius: radius.md, transform: [{ translateX: c.dx }, { rotate: c.rot }] }}
          />
        ))}
      </View>
      <H1>Your saved inspiration, on your lock screen.</H1>
      <Body>Moodrop turns one of your Pinterest boards into a wallpaper that quietly changes through the day.</Body>
      <Body style={{ fontSize: 13 }}>What we access: read-only, your boards only. We never post, edit or share anything.</Body>
    </Screen>
  );
}
