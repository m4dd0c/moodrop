export type Board = { id: string; name: string; pinCount: number; covers: string[] };
export type Pin = { id: string; imageUrl: string; boardId: string };

const img = (seed: string, w = 540, h = 960) => `https://picsum.photos/seed/${seed}/${w}/${h}`;
const names = ['Quiet Mornings', 'Brutalist Concrete', 'Desert Palette', 'Wabi-sabi Rooms', 'Night Streets', 'Botanical', 'Film Grain', 'Slow Interiors'];

export const MOCK_BOARDS: Board[] = names.map((name, i) => ({
  id: `b${i}`,
  name,
  pinCount: 24 + i * 17,
  covers: [0, 1, 2, 3].map((k) => img(`board${i}-${k}`, 240, 240)),
}));

export const mockPinsFor = (boardIds: string[]): Pin[] =>
  boardIds.flatMap((b) => Array.from({ length: 12 }, (_, k) => ({ id: `${b}-p${k}`, boardId: b, imageUrl: img(`${b}-pin${k}`) })));
