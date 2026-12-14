import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { ScrollView } from 'react-native';
import { useStore } from '../src/state/store';
import { Mosaic } from '../src/ui/board';
import { Body, Button, Card, H1, Screen, SectionLabel } from '../src/ui/components';
import { useTheme } from '../src/ui/theme';
import { fonts, space } from '../src/ui/tokens';
import { DeliveryControls, IntervalControls } from './rhythm';

/** Schedule, boards and where. Changes apply as you make them. Same layout language as Settings. */
export default function Edit() {
  const t = useTheme();
  const { boards, boardsLoading, boardIds } = useStore();
  const selected = boards.filter((b) => boardIds.includes(b.id));

  return (
    <Screen footer={<Button label="Done" onPress={() => router.back()} />}>
      <H1>Edit</H1>
      <Body>Changes apply as you make them. Your next wallpaper uses them.</Body>

      <SectionLabel>Schedule</SectionLabel>
      <Card style={{ gap: space.md }}>
        <IntervalControls />
      </Card>

      <SectionLabel>Boards</SectionLabel>
      <Card style={{ gap: space.md }}>
        {boardsLoading && !boards.length && <Body>Loading your boards…</Body>}

        {/* Only the boards in rotation, as previews. Changing them happens on a dedicated page built for long lists. */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
          {selected.map((b) => (
            <View key={b.id} style={{ width: 104 }}>
              <Mosaic covers={b.covers} rounded={16} />
              <Text numberOfLines={1} style={{ fontFamily: fonts.sansMedium, color: t.ink, marginTop: 6, fontSize: 13 }}>{b.name}</Text>
              <Body style={{ fontSize: 12 }}>{b.pinCount} Pins</Body>
            </View>
          ))}
        </ScrollView>
        <Button label={`Change boards (${boardIds.length} of ${boards.length})`} variant="soft" onPress={() => router.push({ pathname: '/boards', params: { from: 'edit' } })} />
      </Card>

      <SectionLabel>Where</SectionLabel>
      <Card style={{ gap: space.sm }}>
        <DeliveryControls showLabel={false} />
      </Card>
    </Screen>
  );
}
