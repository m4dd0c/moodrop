export type Feature = 'search' | 'multiBoard' | 'schedules' | 'editing';

/** v1: everything is free. Later, Play Billing decides. Core features are never gated. */
export const Entitlements = {
  canUse(_feature: Feature): boolean {
    return true;
  },
};
