import { create } from 'zustand';
import { MOCK_BOARDS, Pin, mockPinsFor } from '../mock/data';
import type { WallpaperTarget } from '../../modules/wallpaper-engine';

const HOUR = 3600_000;

type State = {
  connected: boolean;
  boardIds: string[];
  intervalHours: number;
  target: WallpaperTarget;
  wifiOnly: boolean;
  paused: boolean;
  current: Pin | null;
  history: Pin[];
  skipped: string[];
  nextChangeAt: number | null;
  connect: () => void;
  disconnect: () => void;
  toggleBoard: (id: string) => void;
  setInterval: (h: number) => void;
  setTarget: (t: WallpaperTarget) => void;
  setWifiOnly: (v: boolean) => void;
  start: () => void;
  changeNow: () => void;
  skip: () => void;
  togglePause: () => void;
};

const initial = {
  connected: false, boardIds: [] as string[], intervalHours: 6, target: 'both' as WallpaperTarget, wifiOnly: false,
  paused: false, current: null as Pin | null, history: [] as Pin[], skipped: [] as string[], nextChangeAt: null as number | null,
};

export const useStore = create<State>((set, get) => {
  const rotate = (skipCurrent: boolean) => {
    const { boardIds, current, history, skipped, intervalHours } = get();
    const seen = new Set([...history.slice(0, 5).map((p) => p.id), ...skipped, current?.id]);
    const pool = mockPinsFor(boardIds).filter((p) => !seen.has(p.id));
    if (!pool.length) return;
    const next = pool[Math.floor(Math.random() * pool.length)];
    set({
      current: next,
      history: current ? [current, ...history].slice(0, 8) : history,
      skipped: skipCurrent && current ? [...skipped, current.id] : skipped,
      nextChangeAt: Date.now() + intervalHours * HOUR,
    });
  };
  return {
    ...initial,
    connect: () => set({ connected: true }),
    disconnect: () => set({ ...initial }),
    toggleBoard: (id) => set((s) => ({ boardIds: s.boardIds.includes(id) ? s.boardIds.filter((b) => b !== id) : [...s.boardIds, id] })),
    setInterval: (h) => set({ intervalHours: h }),
    setTarget: (target) => set({ target }),
    setWifiOnly: (wifiOnly) => set({ wifiOnly }),
    start: () => { if (!get().current) rotate(false); },
    changeNow: () => rotate(false),
    skip: () => rotate(true),
    togglePause: () => set((s) => ({ paused: !s.paused, nextChangeAt: s.paused ? Date.now() + s.intervalHours * HOUR : null })),
  };
});

export const boardById = (id: string) => MOCK_BOARDS.find((b) => b.id === id);

export function formatRemaining(ms: number): string {
  const m = Math.max(0, Math.round(ms / 60000));
  const h = Math.floor(m / 60);
  return h ? `${h}h ${m % 60}m` : `${m}m`;
}
