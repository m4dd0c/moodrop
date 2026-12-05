import { create } from 'zustand';
import { WallpaperEngine, WallpaperTarget } from '../../modules/wallpaper-engine';
import { listBoards } from '../api/pinterest';
import { signIn } from '../auth/pinterest';
import { AuthError } from '../auth/tokenExchange';
import { Board, MOCK_BOARDS, Pin, mockPinsFor } from '../mock/data';

const HOUR = 3600_000;

type State = {
  ready: boolean;
  sample: boolean;
  boards: Board[];
  boardsLoading: boolean;
  error: string | null;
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
  hydrate: () => Promise<void>;
  connect: () => Promise<void>;
  useSampleData: () => void;
  loadBoards: () => Promise<void>;
  disconnect: () => Promise<void>;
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
  sample: false, boards: [] as Board[], boardsLoading: false, error: null as string | null,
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
    ready: false,
    hydrate: async () => {
      try {
        const a = await WallpaperEngine.getAuthState();
        set({ connected: a.connected, boardIds: a.boardIds, ready: true });
        if (a.connected) await get().loadBoards();
      } catch {
        set({ ready: true });
      }
    },
    connect: async () => {
      set({ error: null });
      try {
        const ok = await signIn();
        if (!ok) return set({ error: 'Sign-in cancelled. Connect whenever you are ready.' });
        set({ connected: true });
        await get().loadBoards();
      } catch (e) {
        set({ error: e instanceof Error ? e.message : 'Something went wrong. Try again.' });
      }
    },
    useSampleData: () => set({ connected: true, sample: true, boards: MOCK_BOARDS, error: null }),
    loadBoards: async () => {
      if (get().sample) return;
      set({ boardsLoading: true, error: null });
      try {
        set({ boards: await listBoards() });
      } catch (e) {
        if (e instanceof AuthError && e.kind === 'expired') set({ connected: false, boardIds: [] });
        set({ error: e instanceof Error ? e.message : 'Could not load boards.' });
      } finally {
        set({ boardsLoading: false });
      }
    },
    disconnect: async () => {
      await WallpaperEngine.clearAll().catch(() => {});
      set({ ...initial, ready: true });
    },
    toggleBoard: (id) => {
      const ids = get().boardIds.includes(id) ? get().boardIds.filter((b) => b !== id) : [...get().boardIds, id];
      set({ boardIds: ids });
      if (!get().sample) WallpaperEngine.saveBoardIds(ids).catch(() => {});
    },
    setInterval: (h) => set({ intervalHours: h }),
    setTarget: (target) => set({ target }),
    setWifiOnly: (wifiOnly) => set({ wifiOnly }),
    start: () => { if (!get().current) rotate(false); },
    changeNow: () => rotate(false),
    skip: () => rotate(true),
    togglePause: () => set((s) => ({ paused: !s.paused, nextChangeAt: s.paused ? Date.now() + s.intervalHours * HOUR : null })),
  };
});

export const boardById = (id: string) => useStore.getState().boards.find((b) => b.id === id);

export function formatRemaining(ms: number): string {
  const m = Math.max(0, Math.round(ms / 60000));
  const h = Math.floor(m / 60);
  return h ? `${h}h ${m % 60}m` : `${m}m`;
}
