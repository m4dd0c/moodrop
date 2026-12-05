import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, ScrollView, Text, View } from 'react-native';
import { boardById, formatRemaining, useStore } from '../src/state/store';
import { Body, Button, H1, Row, Screen } from '../src/ui/components';
import { fonts, radius, space } from '../src/ui/tokens';
import { useTheme } from '../src/ui/theme';

export default function Home() {
  const t = useTheme();
  const { current, history, boardIds, paused, nextChangeAt, changeNow, skip, togglePause } = useStore();
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 30_000); return () => clearInterval(id); }, []);

  const boardName = current ? boardById(current.boardId)?.name : undefined;
  const subtitle = paused ? 'Paused' : nextChangeAt ? `Next change in ${formatRemaining(nextChangeAt - now)}` : '';

  return (
    <Screen footer={
      <>
        <Row style={{ flexWrap: 'nowrap' }}>
          <Button label="Change now" onPress={changeNow} style={{ flex: 1 }} />
          <Button label="Skip" variant="soft" onPress={skip} style={{ flex: 1 }} />
        </Row>
        <Button label={paused ? 'Resume' : 'Pause'} variant="soft" onPress={togglePause} />
      </>
    }>
      <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
        <H1 style={{ fontSize: 28 }}>Now showing</H1>
        <Button label="Settings" variant="soft" onPress={() => router.push('/settings')} style={{ paddingVertical: 8 }} />
      </Row>
      <View style={{ alignItems: 'center' }}>
        <View style={{ width: 220, aspectRatio: 9 / 19.5, borderRadius: 34, borderWidth: 6, borderColor: t.ink, overflow: 'hidden', backgroundColor: t.chip }}>
          {current && <Image source={{ uri: current.imageUrl }} style={{ flex: 1 }} />}
        </View>
      </View>
      <View style={{ alignItems: 'center', gap: 2 }}>
        <Text style={{ fontFamily: fonts.serif, fontSize: 20, color: t.ink }}>{boardName ?? '—'}</Text>
        <Body>{subtitle}</Body>
        <Body style={{ fontSize: 13 }}>{boardIds.length} {boardIds.length === 1 ? 'board' : 'boards'} in rotation</Body>
      </View>
      {history.length > 0 && (
        <>
          <Body>Recently</Body>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
            {history.map((p) => <Image key={p.id} source={{ uri: p.imageUrl }} style={{ width: 64, height: 112, borderRadius: radius.sm }} />)}
          </ScrollView>
        </>
      )}
    </Screen>
  );
}
