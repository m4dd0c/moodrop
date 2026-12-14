import { Image, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { EASE_OUT, STATE_MS } from './motion';
import { useTheme } from './theme';
import { fonts, radius } from './tokens';

/**
 * Square cover mosaic for a board. Pure flex layout (no measuring, no wrapping): every tile is flex:1
 * of its row or column, so the grid always fills the square whatever the number of covers.
 * `selected` (when defined) shows the check badge.
 */
export function Mosaic({ covers, selected, rounded = radius.md }: { covers: string[]; selected?: boolean; rounded?: number }) {
  const t = useTheme();
  const c = covers.slice(0, 4);
  const tile = (uri: string, key: number) => (
    <Image key={key} source={{ uri }} resizeMode="cover" style={{ flex: 1, backgroundColor: t.chip }} />
  );
  let grid = null;
  if (c.length === 1) grid = tile(c[0], 0);
  else if (c.length === 2) grid = <View style={s.rowFill}>{c.map(tile)}</View>;
  else if (c.length === 3)
    grid = (
      <View style={s.rowFill}>
        {tile(c[0], 0)}
        <View style={s.colFill}>{tile(c[1], 1)}{tile(c[2], 2)}</View>
      </View>
    );
  else if (c.length >= 4)
    grid = (
      <View style={s.colFill}>
        <View style={s.rowFill}>{tile(c[0], 0)}{tile(c[1], 1)}</View>
        <View style={s.rowFill}>{tile(c[2], 2)}{tile(c[3], 3)}</View>
      </View>
    );
  return (
    // aspectRatio reserves the square up front, so nothing jumps when covers load.
    <View style={{ aspectRatio: 1, borderRadius: rounded, overflow: 'hidden', backgroundColor: t.chip }}>
      {grid}
      {selected !== undefined && (
        <Animated.View
          pointerEvents="none"
          style={[
            { position: 'absolute', top: 6, right: 6, width: 24, height: 24, borderRadius: 12, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' },
            { opacity: selected ? 1 : 0, transform: [{ scale: selected ? 1 : 0.8 }] },
            { transitionProperty: ['opacity', 'transform'], transitionDuration: `${STATE_MS}ms`, transitionTimingFunction: EASE_OUT },
          ]}
        >
          <Text style={{ color: t.onAccent, fontFamily: fonts.sansMedium, fontSize: 13 }}>✓</Text>
        </Animated.View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  rowFill: { flex: 1, flexDirection: 'row', gap: 2 },
  colFill: { flex: 1, gap: 2 },
});
