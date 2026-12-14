import { requireNativeModule } from 'expo';

export type WallpaperTarget = 'home' | 'lock' | 'both';

export type RotationStatus = {
  scheduled: boolean;
  paused: boolean;
  haptics: boolean;
  needsReconnect: boolean;
  historyIds: string[];
  boardIds: string[];
  target: WallpaperTarget;
  wifiOnly: boolean;
  workState: string | null;
  nextRunAt: number | null;
  lastChangeAt: number | null;
  currentId: string | null;
  lastError: string | null;
  intervalMinutes: number;
  imageCount: number;
};

export type AuthState = {
  connected: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  accessExpiresAt: number;
  refreshExpiresAt: number;
  boardIds: string[];
};

type WallpaperEngineNative = {
  setFromUrl(url: string, target: WallpaperTarget): Promise<void>;
  saveConfig(urls: string[], intervalMinutes: number, target: WallpaperTarget, wifiOnly: boolean): Promise<void>;
  scheduleRotation(): Promise<void>;
  cancelRotation(): Promise<void>;
  changeNow(): Promise<void>;
  skip(): Promise<void>;
  setPin(pinId: string): Promise<void>;
  pause(): Promise<void>;
  resume(): Promise<void>;
  saveSettings(intervalMinutes: number, target: WallpaperTarget, wifiOnly: boolean): Promise<void>;
  isBatteryUnrestricted(): Promise<boolean>;
  openBatterySettings(): Promise<void>;
  saveHaptics(enabled: boolean): Promise<void>;
  saveTokenProxy(url: string): Promise<void>;
  saveClientCredentials(id: string, secret: string): Promise<void>;
  getStatus(): Promise<RotationStatus>;
  saveTokens(access: string, refresh: string | null, accessExpiresAt: number, refreshExpiresAt: number | null): Promise<void>;
  getAuthState(): Promise<AuthState>;
  saveBoardIds(ids: string[]): Promise<void>;
  clearAll(): Promise<void>;
};

export const WallpaperEngine = requireNativeModule<WallpaperEngineNative>('WallpaperEngine');
