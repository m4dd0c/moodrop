import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';
import type { Board } from '../src/mock/data';
import { useStore } from '../src/state/store';
import { Mosaic } from '../src/ui/board';
import { Body, Button, Card, H1, PressableScale, Screen } from '../src/ui/components';
import { EASE_OUT, STATE_MS, useRise } from '../src/ui/motion';
import { useTheme } from '../src/ui/theme';
import { fonts, radius, space } from '../src/ui/tokens';

// Search appears once the list is long enough to need it.
const SEARCH_FROM = 6;

/** One slim row: small cover, name and Pin count, and a check circle. Scales to dozens of boards. */
function BoardRow({ board, index, on, onToggle }: { board: Board; index: number; on: boolean; onToggle: () => void }) {
  const t = useTheme();
  const entering = useRise(index, 30, 10);
  return (
    <Animated.View entering={entering}>
      <PressableScale label={`${board.name}, ${board.pinCount} Pins${on ? ', selected' : ''}`} haptic="selection" onPress={onToggle}>
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.sm, borderRadius: radius.md, borderColor: on ? t.accent : 'transparent' }}>
          <View style={{ width: 56 }}>
            <Mosaic covers={board.covers} rounded={12} />
          </View>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={{ fontFamily: fonts.sansMedium, color: t.ink, fontSize: 16 }}>{board.name}</Text>
            <Body style={{ fontSize: 13 }}>{board.pinCount} {board.pinCount === 1 ? 'Pin' : 'Pins'}</Body>
          </View>
          <Animated.View
            style={{
              width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center',
              borderColor: on ? t.accent : t.muted, backgroundColor: on ? t.accent : 'transparent',
              transitionProperty: ['backgroundColor', 'borderColor'], transitionDuration: `${STATE_MS}ms`, transitionTimingFunction: EASE_OUT,
            }}
          >
            {on && <Ionicons name="checkmark" size={16} color={t.onAccent} />}
          </Animated.View>
        </Card>
      </PressableScale>
    </Animated.View>
  );
}

export default function Boards() {
  const t = useTheme();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const editing = from === 'edit';
  const { boards: all, boardsLoading, error, boardIds, toggleBoard, started, loadBoards } = useStore();
  const [q, setQ] = useState('');
  const boards = all.filter((b) => b.name.toLowerCase().includes(q.trim().toLowerCase()));

  const label = !boardIds.length ? 'Pick at least one board' : editing ? 'Done' : `Continue with ${boardIds.length}`;
  const onDone = () => (editing ? router.back() : router.replace(started ? '/home' : '/rhythm'));

  return (
    <Screen footer={<Button label={label} disabled={!boardIds.length} onPress={onDone} />}>
      <H1>Choose your boards</H1>
      {/* Static line + a counter on its own fixed-height line, so picking a board never reflows the text. */}
      <Body>Moodrop picks from these at random.</Body>
      <Text numberOfLines={1} style={{ fontFamily: fonts.sansMedium, fontSize: 14, minHeight: 20, color: boardIds.length ? t.accent : t.muted, fontVariant: ['tabular-nums'] }}>
        {all.length ? `${boardIds.length} of ${all.length} selected` : ' '}
      </Text>

      {all.length > SEARCH_FROM && (
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: t.chip, borderRadius: radius.pill, paddingHorizontal: 16, gap: 8 }}>
          <Ionicons name="search" size={18} color={t.muted} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search your boards"
            placeholderTextColor={t.muted}
            autoCorrect={false}
            style={{ flex: 1, minHeight: 46, color: t.ink, fontFamily: fonts.sans, fontSize: 15 }}
          />
          {q.length > 0 && (
            <Pressable onPress={() => setQ('')} hitSlop={12} accessibilityLabel="Clear search">
              <Ionicons name="close-circle" size={18} color={t.muted} />
            </Pressable>
          )}
        </View>
      )}

      {error && <Body style={{ color: t.accent }}>{error}</Body>}
      {error && <Button label="Try again" variant="soft" onPress={() => loadBoards(true)} />}
      {boardsLoading && !all.length && <Body>Loading your boards…</Body>}
      {!boardsLoading && !error && !all.length && <Body>No boards yet. Save a few Pins from your feed to a board first.</Body>}
      {!!all.length && !boards.length && <Body>No boards match "{q}".</Body>}

      <View style={{ gap: space.sm }}>
        {boards.map((b, i) => (
          <BoardRow key={b.id} board={b} index={i} on={boardIds.includes(b.id)} onToggle={() => toggleBoard(b.id)} />
        ))}
      </View>
    </Screen>
  );
}
