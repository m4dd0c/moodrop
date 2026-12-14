import * as Haptics from 'expo-haptics';

// One gateway for every haptic in the app, so a single setting can switch them all off.
let enabled = true;
export const setHapticsEnabled = (v: boolean) => { enabled = v; };

export const impact = () => { if (enabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); };
export const selection = () => { if (enabled) Haptics.selectionAsync().catch(() => {}); };
export const notify = (kind: 'success' | 'error') => {
  if (!enabled) return;
  Haptics.notificationAsync(kind === 'success' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {});
};
