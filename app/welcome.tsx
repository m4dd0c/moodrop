import { router } from 'expo-router';
import { Image, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useRise } from '../src/ui/motion';
import { useStore } from '../src/state/store';
import { Body, Button, H1, Screen } from '../src/ui/components';
import { radius } from '../src/ui/tokens';

function FanCard({ seed, rot, dx, index }: { seed: string; rot: string; dx: number; index: number }) {
  // The entrance lives on a wrapper so it can't clobber the card's own tilt.
  const entering = useRise(index, 90);
  return (
    <Animated.View entering={entering} style={{ position: 'absolute', marginLeft: dx }}>
      <Image
        source={{ uri: `https://picsum.photos/seed/${seed}/300/420` }}
        style={{ width: 150, height: 210, borderRadius: radius.md, transform: [{ rotate: rot }] }}
      />
    </Animated.View>
  );
}

const cards = [
  { seed: 'w1', rot: '-8deg', dx: -60 },
  { seed: 'w2', rot: '3deg', dx: 0 },
  { seed: 'w3', rot: '10deg', dx: 60 },
];

export default function Welcome() {
  const { connect, error } = useStore();
  return (
    <Screen
      scroll={false}
      footer={
        <>
          {error && <Body style={{ textAlign: 'center' }}>{error}</Body>}
          <Button label="Connect Pinterest" onPress={async () => { await connect(); if (useStore.getState().connected) router.replace('/boards'); }} />
        </>
      }
    >
      <View style={{ height: 300, alignItems: 'center', justifyContent: 'center' }}>
        {cards.map((c, i) => <FanCard key={c.seed} index={i} {...c} />)}
      </View>
      <H1>Your saved inspiration, on your lock screen.</H1>
      <Body>Moodrop turns one of your Pinterest boards into a wallpaper that quietly changes through the day.</Body>
      <Body style={{ fontSize: 13 }}>What we access: read-only, your boards only. We never post, edit or share anything.</Body>
    </Screen>
  );
}
