import { WallpaperEngine } from '../../modules/wallpaper-engine';
import { getAccessToken } from '../auth/pinterest';
import { AuthError } from '../auth/tokenExchange';
import type { Board } from '../mock/data';

const BASE = 'https://api.pinterest.com/v5';

export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly retryable: boolean) {
    super(message);
  }
}

async function get<T>(path: string, query: Record<string, string> = {}): Promise<T> {
  const token = await getAccessToken();
  const qs = new URLSearchParams(query).toString();
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}${qs ? `?${qs}` : ''}`, { headers: { Authorization: `Bearer ${token}` } });
  } catch {
    throw new ApiError("Couldn't reach Pinterest. Check your connection.", 0, true);
  }
  if (res.status === 401) {
    await WallpaperEngine.clearAll();
    throw new AuthError('Pinterest needs you to reconnect. Tap to sign in again.', 'expired');
  }
  if (res.status === 429) throw new ApiError('Pinterest is busy. Try again in a minute.', 429, true);
  if (res.status === 403) {
    // Surface Pinterest's own reason so access problems are diagnosable.
    const body = await res.json().catch(() => ({} as { code?: number; message?: string }));
    const reason = body.message ? `${body.message}${body.code ? ` (code ${body.code})` : ''}` : 'no reason given';
    throw new ApiError(`Pinterest didn't allow access to that: ${reason}`, 403, false);
  }
  if (!res.ok) throw new ApiError(`Pinterest error (${res.status}).`, res.status, res.status >= 500);
  return res.json() as Promise<T>;
}

// TODO(verify against live API): field names for board media/thumbnails.
type ApiBoard = {
  id: string;
  name: string;
  pin_count?: number;
  privacy?: string;
  media?: { image_cover_url?: string; pin_thumbnail_urls?: string[] };
};
type Page<T> = { items: T[]; bookmark?: string | null };

export async function listBoards(): Promise<Board[]> {
  const out: Board[] = [];
  let bookmark: string | undefined;
  do {
    const page = await get<Page<ApiBoard>>('/boards', { page_size: '50', ...(bookmark ? { bookmark } : {}) });
    for (const b of page.items) {
      const thumbs = b.media?.pin_thumbnail_urls ?? [];
      const covers = thumbs.length ? thumbs.slice(0, 4) : b.media?.image_cover_url ? [b.media.image_cover_url] : [];
      out.push({ id: b.id, name: b.name, pinCount: b.pin_count ?? 0, covers });
    }
    bookmark = page.bookmark ?? undefined;
  } while (bookmark);
  return out;
}

export type PinInfo = { id: string; imageUrl: string; boardId: string };

// TODO(verify): media.images size keys. History/current thumbnails only; IDs are the stored data.
type ApiPin = { id: string; board_id?: string; media?: { images?: Record<string, { url: string; width: number; height: number }> } };

export async function getPin(id: string): Promise<PinInfo | null> {
  try {
    const pin = await get<ApiPin>(`/pins/${id}`);
    const images = Object.values(pin.media?.images ?? {});
    // Prefer a mid-size image for thumbnails; fall back to the largest.
    const sorted = images.sort((a, b) => b.width - a.width);
    const pick = sorted.find((i) => i.width <= 800) ?? sorted[sorted.length - 1];
    return pick ? { id: pin.id, imageUrl: pick.url, boardId: pin.board_id ?? '' } : null;
  } catch (e) {
    if (e instanceof AuthError) throw e;
    return null; // Pin deleted or unavailable: just drop it from the strip.
  }
}
