export const MIN_INTERVAL_MIN = 15; // WorkManager's periodic minimum
export const MAX_INTERVAL_MIN = 7 * 24 * 60; // 7 days

export const clampInterval = (m: number): number => {
  if (!Number.isFinite(m)) return 360;
  return Math.min(MAX_INTERVAL_MIN, Math.max(MIN_INTERVAL_MIN, Math.round(m)));
};

export function describeInterval(min: number): string {
  if (min % 1440 === 0) return `${min / 1440} ${min === 1440 ? 'day' : 'days'}`;
  if (min % 60 === 0) return `${min / 60} ${min === 60 ? 'hour' : 'hours'}`;
  if (min > 60) return `${Math.floor(min / 60)}h ${min % 60}m`;
  return `${min} min`;
}

export function formatRemaining(ms: number): string {
  const m = Math.max(0, Math.round(ms / 60000));
  const h = Math.floor(m / 60);
  return h ? `${h}h ${m % 60}m` : `${m}m`;
}
