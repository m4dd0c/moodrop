import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, Text, View } from 'react-native';
import { boardById, formatRemaining, useStore } from '../src/state/store';
import { Body, Button, H1, Row, Screen } from '../src/ui/components';
import { fonts, radius, space } from '../src/ui/tokens';
import { useTheme } from '../src/ui/theme';

const ago = (ms: number) => (ms < 45_000 ? 'just now' : `${formatRemaining(ms)} ago`);

export default function Home() {
  const t = useTheme();
  const { busy, lastChangeAt, error, current, history, boardIds, paused, nextChangeAt, changeNow, skip, togglePause } = useStore();
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 30_000); return () => clearInterval(id); }, []);

  const boardName = current ? boardById(current.boardId)?.name : undefined;
  const subtitle = paused ? 'Paused' : nextChangeAt ? `Next change in ${formatRemaining(nextChangeAt - now)}` : '';

  return (
    <Screen footer={
      <>
        <Row style={{ flexWrap: 'nowrap' }}>
          <Button label={busy === 'change' ? 'Changing…' : 'Change now'} loading={busy === 'change'} disabled={!!busy && busy !== 'change'} onPress={changeNow} style={{ flex: 1 }} />
          <Button label={busy === 'skip' ? 'Skipping…' : 'Skip'} variant="soft" loading={busy === 'skip'} disabled={!!busy && busy !== 'skip'} onPress={skip} style={{ flex: 1 }} />
        </Row>
        <Button label={paused ? 'Resume' : 'Pause'} variant="soft" loading={busy === 'pause'} disabled={!!busy && busy !== 'pause'} onPress={togglePause} />
      </>
    }>
      <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
        <H1 style={{ fontSize: 28 }}>Now showing</H1>
        <Button label="Settings" variant="soft" onPress={() => router.push('/settings')} style={{ paddingVertical: 8 }} />
      </Row>
      <View style={{ alignItems: 'center' }}>
        <View style={{ width: 220, aspectRatio: 9 / 19.5, borderRadius: 34, borderWidth: 6, borderColor: t.ink, overflow: 'hidden', backgroundColor: t.chip }}>
          {current && <Image source={{ uri: current.imageUrl }} style={{ flex: 1 }} />}
          {(busy === 'change' || busy === 'skip') && (
            <View style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <ActivityIndicator color="#fff" />
              <Text style={{ color: '#fff', fontFamily: fonts.sansMedium }}>Setting wallpaper…</Text>
            </View>
          )}
        </View>
      </View>
      <View style={{ alignItems: 'center', gap: 2 }}>
        <Text style={{ fontFamily: fonts.serif, fontSize: 20, color: t.ink }}>{boardName ?? '—'}</Text>
        <Body>{subtitle}</Body>
        {lastChangeAt && !busy ? <Body style={{ fontSize: 13 }}>Updated {ago(now - lastChangeAt)}</Body> : null}
        {error && <Body style={{ color: t.accent, textAlign: 'center' }}>{error}</Body>}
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
