import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, TextInput, View } from 'react-native';
import { useStore } from '../src/state/store';
import { Body, Button, Card, H1, Screen } from '../src/ui/components';
import { fonts, radius, space } from '../src/ui/tokens';
import { useTheme } from '../src/ui/theme';
import { Text } from 'react-native';

function Mosaic({ covers }: { covers: string[] }) {
  const t = useTheme();
  const [w, setW] = useState(0);
  const tile = covers.length === 1 ? w : w / 2;
  return (
    <View
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      style={{ flexDirection: 'row', flexWrap: 'wrap', borderRadius: radius.md, overflow: 'hidden', backgroundColor: t.chip, height: covers.length > 2 ? w : covers.length ? tile : w * 0.6 }}
    >
      {w > 0 && covers.slice(0, 4).map((c, i) => (
        <Image key={i} source={{ uri: c }} resizeMode="cover" style={{ width: tile, height: covers.length > 2 ? tile : w }} />
      ))}
    </View>
  );
}

export default function Boards() {
  const t = useTheme();
  const { boards: all, boardsLoading, error, boardIds, toggleBoard, current, loadBoards } = useStore();
  const [q, setQ] = useState('');
  const boards = all.filter((b) => b.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <Screen footer={<Button label={boardIds.length ? `Continue with ${boardIds.length}` : 'Pick at least one board'} disabled={!boardIds.length}
      onPress={() => router.replace(current ? '/home' : '/rhythm')} />}>
      <H1>Choose your boards</H1>
      <Body>Moodrop will pick from these at random.</Body>
      {all.length > 12 && (
        <TextInput value={q} onChangeText={setQ} placeholder="Search boards" placeholderTextColor={t.muted}
          style={{ backgroundColor: t.chip, color: t.ink, borderRadius: radius.pill, paddingHorizontal: 18, paddingVertical: 12, fontFamily: fonts.sans }} />
      )}
      {error && <Body style={{ color: t.accent }}>{error}</Body>}
      {error && <Button label="Try again" variant="soft" onPress={loadBoards} />}
      {boardsLoading && <Body>Loading your boards…</Body>}
      {!boardsLoading && !error && !boards.length && <Body>No boards yet. Save a few Pins from your feed to a board first.</Body>}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
        {boards.map((b) => {
          const on = boardIds.includes(b.id);
          return (
            <Pressable key={b.id} onPress={() => toggleBoard(b.id)} style={{ width: '47%' }}>
              <Card style={{ padding: space.sm, borderWidth: 2, borderColor: on ? t.accent : 'transparent' }}>
                <Mosaic covers={b.covers} />
                <Text style={{ fontFamily: fonts.sansMedium, color: t.ink, marginTop: space.sm }}>{b.name}</Text>
                <Body style={{ fontSize: 13 }}>{b.pinCount} Pins{on ? '  ✓' : ''}</Body>
              </Card>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}
