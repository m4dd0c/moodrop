import { requireNativeModule } from 'expo';

export type WallpaperTarget = 'home' | 'lock' | 'both';

export type RotationStatus = {
  scheduled: boolean;
  workState: string | null;
  nextRunAt: number | null;
  lastChangeAt: number | null;
  currentId: string | null;
  lastError: string | null;
  intervalMinutes: number;
  imageCount: number;
};

type WallpaperEngineNative = {
  setFromUrl(url: string, target: WallpaperTarget): Promise<void>;
  saveConfig(urls: string[], intervalMinutes: number, target: WallpaperTarget, wifiOnly: boolean): Promise<void>;
  scheduleRotation(): Promise<void>;
  cancelRotation(): Promise<void>;
  changeNow(): Promise<void>;
  getStatus(): Promise<RotationStatus>;
  clearAll(): Promise<void>;
};

export const WallpaperEngine = requireNativeModule<WallpaperEngineNative>('WallpaperEngine');
