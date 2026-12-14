import { create } from 'zustand';
import { WallpaperEngine, WallpaperTarget } from '../../modules/wallpaper-engine';
import { getPin, listBoards } from '../api/pinterest';
import { handOverCredentials, signIn } from '../auth/pinterest';
import { AuthError } from '../auth/tokenExchange';
import { notify, setHapticsEnabled } from '../ui/haptics';
import { clampInterval, formatRemaining } from './interval';
import { Board, MOCK_BOARDS, Pin, mockPinsFor } from '../mock/data';

const MINUTE = 60_000;

type State = {
  ready: boolean;
  /** True once rotation has been set up (a wallpaper was applied or a schedule exists). Decides setup vs Home. */
  started: boolean;
  haptics: boolean;
  setHaptics: (on: boolean) => void;
  busy: 'change' | 'skip' | 'pause' | null;
  lastChangeAt: number | null;
  sample: boolean;
  boards: Board[];
  boardsLoading: boolean;
  error: string | null;
  connected: boolean;
  boardIds: string[];
  intervalMinutes: number;
  target: WallpaperTarget;
  wifiOnly: boolean;
  paused: boolean;
  current: Pin | null;
  history: Pin[];
  skipped: string[];
  nextChangeAt: number | null;
  hydrate: () => Promise<void>;
  refresh: () => Promise<void>;
  connect: () => Promise<void>;
  useSampleData: () => void;
  connectWithDevToken: () => Promise<void>;
  /** Loads boards once; overlapping or recent calls reuse the result. `force` always refetches. */
  loadBoards: (force?: boolean) => Promise<void>;
  disconnect: () => Promise<void>;
  toggleBoard: (id: string) => void;
  setIntervalMinutes: (m: number) => void;
  setTarget: (t: WallpaperTarget) => void;
  setWifiOnly: (v: boolean) => void;
  start: () => Promise<void>;
  changeNow: () => Promise<void>;
  skip: () => Promise<void>;
  setPin: (id: string) => Promise<void>;
  togglePause: () => Promise<void>;
};

const initial = {
  haptics: true,
  started: false, busy: null as 'change' | 'skip' | 'pause' | null, lastChangeAt: null as number | null,
  sample: false, boards: [] as Board[], boardsLoading: false, error: null as string | null,
  connected: false, boardIds: [] as string[], intervalMinutes: 360, target: 'both' as WallpaperTarget, wifiOnly: false,
  paused: false, current: null as Pin | null, history: [] as Pin[], skipped: [] as string[], nextChangeAt: null as number | null,
};

let boardsInflight: Promise<void> | null = null;
let boardsLoadedAt = 0;
const BOARDS_FRESH_MS = 60_000;

export const useStore = create<State>((set, get) => {
  const mockRotate = (skipCurrent: boolean) => {
    const { boardIds, current, history, skipped, intervalMinutes } = get();
    const seen = new Set([...history.slice(0, 5).map((p) => p.id), ...skipped, current?.id]);
    const pool = mockPinsFor(boardIds).filter((p) => !seen.has(p.id));
    if (!pool.length) return;
    const next = pool[Math.floor(Math.random() * pool.length)];
    set({
      current: next,
      history: current ? [current, ...history].slice(0, 8) : history,
      skipped: skipCurrent && current ? [...skipped, current.id] : skipped,
      nextChangeAt: Date.now() + intervalMinutes * MINUTE,
    });
  };
  const fail = (e: unknown) => set({ error: e instanceof Error ? e.message : 'Something went wrong.' });

  const pinCache = new Map<string, Pin>();
  const resolve = async (id: string): Promise<Pin | null> => {
    const hit = pinCache.get(id);
    if (hit) return hit;
    const info = await getPin(id);
    if (info) pinCache.set(id, info);
    return info;
  };

  /** Pull the native engine's state into the UI. Source of truth in real mode. */
  const sync = async () => {
    const st = await WallpaperEngine.getStatus();
    if (st.needsReconnect) {
      set({ connected: false, error: 'Pinterest needs you to reconnect. Tap to sign in again.' });
      return;
    }
    // If a lookup fails (offline), keep what's already on screen rather than blanking the preview.
    const prev = get().current;
    const current = st.currentId ? ((await resolve(st.currentId)) ?? (prev?.id === st.currentId ? prev : null)) : null;
    const history = (await Promise.all(st.historyIds.map(resolve))).filter((p): p is Pin => !!p);
    set({
      current, history, paused: st.paused, boardIds: st.boardIds, lastChangeAt: st.lastChangeAt,
      started: st.lastChangeAt != null || st.scheduled,
      intervalMinutes: clampInterval(st.intervalMinutes),
      target: st.target, wifiOnly: st.wifiOnly,
      nextChangeAt: st.paused ? null : st.nextRunAt,
      error: st.lastError,
    });
  };

  const pushSettings = async () => {
    const { intervalMinutes, target, wifiOnly, paused } = get();
    await WallpaperEngine.saveSettings(intervalMinutes, target, wifiOnly);
    if (!paused && (await WallpaperEngine.getStatus()).scheduled) await WallpaperEngine.scheduleRotation();
  };

  const act = async (kind: 'change' | 'skip' | 'pause', fn: () => Promise<void>) => {
    if (get().busy) return; // ignore taps while a change is running
    set({ busy: kind, error: null });
    try { await fn(); } catch (e) { fail(e); }
    await sync().catch(() => {});
    set({ busy: null });
    // One haptic per finished action the user caused, paired with the on-screen result.
    if (kind !== 'pause') {
      notify(get().error ? 'error' : 'success');
    }
  };

  return {
    ...initial,
    ready: false,
    busy: null,
    lastChangeAt: null,
    hydrate: async () => {
      try {
        // Native reads only (fast, no network), so the first screen is chosen correctly.
        const [a, st] = await Promise.all([WallpaperEngine.getAuthState(), WallpaperEngine.getStatus()]);
        setHapticsEnabled(st.haptics);
        set({
          connected: a.connected,
          boardIds: a.boardIds,
          started: st.lastChangeAt != null || st.scheduled,
          haptics: st.haptics,
          paused: st.paused,
          lastChangeAt: st.lastChangeAt,
          intervalMinutes: clampInterval(st.intervalMinutes),
          target: st.target,
          wifiOnly: st.wifiOnly,
          nextChangeAt: st.paused ? null : st.nextRunAt,
          ready: true,
        });
      } catch {
        set({ ready: true });
        return;
      }
      // Network work happens after the screen is up.
      if (get().connected) {
        await get().loadBoards();
        await sync().catch(() => {});
      }
    },
    setHaptics: (on) => {
      setHapticsEnabled(on);
      set({ haptics: on });
      WallpaperEngine.saveHaptics(on).catch(() => {});
    },
    /** Re-read the engine. Called on foreground and periodically so background changes show up. */
    refresh: async () => {
      if (get().sample || get().busy || !get().connected) return;
      await sync().catch(() => {});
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
    // DEV ONLY: bypasses OAuth with a portal-generated token (Trial apps can't exchange codes yet).
    connectWithDevToken: async () => {
      const token = process.env.EXPO_PUBLIC_PINTEREST_DEV_TOKEN;
      if (!__DEV__ || !token) return set({ error: 'No dev token configured.' });
      try {
        await WallpaperEngine.saveTokens(token, null, Date.now() + 29 * 24 * 3600_000, null);
        await handOverCredentials(process.env.EXPO_PUBLIC_PINTEREST_APP_ID ?? '');
        set({ connected: true, error: null });
        await get().loadBoards();
      } catch (e) {
        fail(e);
      }
    },
    useSampleData: () => set({ connected: true, sample: true, boards: MOCK_BOARDS, error: null }),
    loadBoards: async (force = false) => {
      if (get().sample) return;
      // Already loading: share that request instead of starting a second one (which flashed "Loading" over a full list).
      if (boardsInflight) return boardsInflight;
      // Fresh enough: keep what's on screen.
      if (!force && get().boards.length && Date.now() - boardsLoadedAt < BOARDS_FRESH_MS) return;
      // Only show the loading state when there is nothing to show yet.
      set({ boardsLoading: !get().boards.length, error: null });
      boardsInflight = (async () => {
        try {
          set({ boards: await listBoards() });
          boardsLoadedAt = Date.now();
        } catch (e) {
          if (e instanceof AuthError && e.kind === 'expired') set({ connected: false, boardIds: [] });
          set({ error: e instanceof Error ? e.message : 'Could not load boards.' });
        } finally {
          set({ boardsLoading: false });
          boardsInflight = null;
        }
      })();
      return boardsInflight;
    },
    disconnect: async () => {
      await WallpaperEngine.clearAll().catch(() => {});
      boardsLoadedAt = 0;
      set({ ...initial, ready: true });
    },
    toggleBoard: (id) => {
      const ids = get().boardIds.includes(id) ? get().boardIds.filter((b) => b !== id) : [...get().boardIds, id];
      set({ boardIds: ids });
      if (!get().sample) WallpaperEngine.saveBoardIds(ids).catch(() => {});
    },
    setIntervalMinutes: (m) => { set({ intervalMinutes: clampInterval(m) }); if (!get().sample) pushSettings().catch(fail); },
    setTarget: (target) => { set({ target }); if (!get().sample) pushSettings().catch(fail); },
    setWifiOnly: (wifiOnly) => { set({ wifiOnly }); if (!get().sample) pushSettings().catch(fail); },
    start: async () => {
      if (get().sample) { if (!get().current) mockRotate(false); return; }
      await act('change', async () => {
        await pushSettings();
        await WallpaperEngine.saveBoardIds(get().boardIds);
        await WallpaperEngine.scheduleRotation();
        await WallpaperEngine.changeNow();
      });
    },
    changeNow: async () => {
      if (get().sample) return mockRotate(false);
      await act('change', () => WallpaperEngine.changeNow());
    },
    skip: async () => {
      if (get().sample) return mockRotate(true);
      await act('skip', () => WallpaperEngine.skip());
    },
    setPin: async (id) => {
      if (get().sample) {
        const { history, current } = get();
        const pin = history.find((p) => p.id === id);
        if (pin) set({ current: pin, history: [...(current ? [current] : []), ...history.filter((p) => p.id !== id)].slice(0, 8) });
        return;
      }
      await act('change', () => WallpaperEngine.setPin(id));
    },
    togglePause: async () => {
      if (get().sample) return set((s) => ({ paused: !s.paused, nextChangeAt: s.paused ? Date.now() + s.intervalMinutes * MINUTE : null }));
      await act('pause', () => (get().paused ? WallpaperEngine.resume() : WallpaperEngine.pause()));
    },
  };
});

export const boardById = (id: string) => useStore.getState().boards.find((b) => b.id === id);

export { formatRemaining };
