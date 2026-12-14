import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { CROSSFADE_IN, CROSSFADE_OUT, STATE_TRANSITION } from '../src/ui/motion';
import { boardById, formatRemaining, useStore } from '../src/state/store';
import { Body, Button, Card, H1, IconButton, PressableScale, Row, Screen, Stat } from '../src/ui/components';
import { fonts, radius, space } from '../src/ui/tokens';
import { useTheme } from '../src/ui/theme';

const ago = (ms: number) => (ms < 45_000 ? 'Just now' : `${formatRemaining(ms)} ago`);

export default function Home() {
  const t = useTheme();
  const { busy, lastChangeAt, error, current, history, boardIds, paused, nextChangeAt, changeNow, skip, togglePause, refresh } = useStore();
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 30_000); return () => clearInterval(id); }, []);

  // The background worker changes the wallpaper without the app's involvement, so re-read the
  // engine when the app returns to the foreground and every 15s while this screen is open.
  useEffect(() => {
    refresh();
    const sub = AppState.addEventListener('change', (st) => { if (st === 'active') refresh(); });
    const id = setInterval(refresh, 15_000);
    return () => { sub.remove(); clearInterval(id); };
  }, [refresh]);

  const boardName = current ? boardById(current.boardId)?.name : undefined;
  const next = paused ? 'Paused' : nextChangeAt ? formatRemaining(nextChangeAt - now) : '—';
  const changed = lastChangeAt ? ago(now - lastChangeAt) : '—';

  return (
    <Screen footer={
      <>
        {/* One primary action on top; the two secondary ones share the row below. */}
        <Button label={busy === 'change' ? 'Changing…' : 'Change now'} loading={busy === 'change'} disabled={!!busy && busy !== 'change'} onPress={changeNow} />
        <Row style={{ flexWrap: 'nowrap' }}>
          <Button label={busy === 'skip' ? 'Skipping…' : 'Skip'} variant="soft" loading={busy === 'skip'} disabled={!!busy && busy !== 'skip'} onPress={skip} style={{ flex: 1 }} />
          <Button label={paused ? 'Resume' : 'Pause'} variant="soft" loading={busy === 'pause'} disabled={!!busy && busy !== 'pause'} onPress={togglePause} style={{ flex: 1 }} />
        </Row>
      </>
    }>
      <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
        <H1 numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={{ fontSize: 28, flexShrink: 1 }}>Now showing</H1>
        <Row style={{ flexWrap: 'nowrap', gap: space.sm }}>
          <IconButton icon="create-outline" label="Edit schedule, boards and where" onPress={() => router.push('/edit')} />
          <IconButton icon="settings-outline" label="Settings" onPress={() => router.push('/settings')} />
        </Row>
      </Row>
      <View style={{ alignItems: 'center' }}>
        <View style={{ width: 220, aspectRatio: 9 / 19.5, borderRadius: 34, borderWidth: 6, borderColor: t.ink, overflow: 'hidden', backgroundColor: t.chip }}>
          {/* Keyed layer: old and new wallpapers crossfade instead of swapping abruptly. */}
          {current && (
            <Animated.View key={current.id} entering={CROSSFADE_IN} exiting={CROSSFADE_OUT} style={StyleSheet.absoluteFill}>
              <Image source={{ uri: current.imageUrl }} style={{ flex: 1 }} />
            </Animated.View>
          )}
          {/* Always mounted; fades in and out so progress never pops. */}
          <Animated.View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: busy === 'change' || busy === 'skip' ? 1 : 0, ...STATE_TRANSITION('opacity') },
            ]}
          >
            <ActivityIndicator color="#fff" />
            <Text style={{ color: '#fff', fontFamily: fonts.sansMedium }}>Setting wallpaper…</Text>
          </Animated.View>
        </View>
      </View>
      <Text style={{ fontFamily: fonts.serif, fontSize: 22, color: t.ink, textAlign: 'center' }}>{boardName ?? '—'}</Text>
      {/* One compact readout instead of three stacked lines. */}
      <Card style={{ paddingVertical: space.md }}>
        <Row style={{ flexWrap: 'nowrap', gap: 0 }}>
          <Stat label="Next change" value={next} />
          <View style={{ width: 1, alignSelf: 'stretch', backgroundColor: t.chip }} />
          <Stat label="Last changed" value={changed} />
          <View style={{ width: 1, alignSelf: 'stretch', backgroundColor: t.chip }} />
          <Stat label={boardIds.length === 1 ? 'Board' : 'Boards'} value={String(boardIds.length)} />
        </Row>
      </Card>
      {error && <Body style={{ color: t.accent, textAlign: 'center' }}>{error}</Body>}
      {history.length > 0 && (
        <>
          <Body>Recently · tap one to use it again</Body>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
            {history.map((p) => (
              <PressableScale key={p.id} label="Past wallpaper, tap to preview" haptic="selection" onPress={() => router.push({ pathname: '/pin', params: { id: p.id } })}>
                <Image source={{ uri: p.imageUrl }} style={{ width: 64, height: 112, borderRadius: radius.sm }} />
              </PressableScale>
            ))}
          </ScrollView>
        </>
      )}
    </Screen>
  );
}
