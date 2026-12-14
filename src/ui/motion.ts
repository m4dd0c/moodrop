import { useMemo } from 'react';
import type { CSSTransitionProperties } from 'react-native-reanimated';
import { cubicBezier, FadeIn, FadeInDown, FadeOut, ReduceMotion, useReducedMotion } from 'react-native-reanimated';

/** Strong ease-out for UI (the same curve everywhere). */
export const EASE_OUT = cubicBezier(0.23, 1, 0.32, 1);

/** Press feedback: near-imperceptible, inside the 100-150ms budget. */
export const PRESS_MS = 120;
export const PRESS_SCALE = 0.97;
/** Small state changes (chip selected, border, badge). */
export const STATE_MS = 150;

// Layout-animation builders live at module scope so they aren't rebuilt per render.
export const CROSSFADE_IN = FadeIn.duration(250).reduceMotion(ReduceMotion.System);
export const CROSSFADE_OUT = FadeOut.duration(250).reduceMotion(ReduceMotion.System);

/**
 * Staggered rise-in for content the user is waiting on (not for things seen all day).
 * Stagger 40ms, capped so a long list doesn't take seconds. Skipped under reduced motion.
 */
export function useRise(index = 0, step = 40, cap = 8) {
  const reduced = useReducedMotion();
  return useMemo(
    () => (reduced ? undefined : FadeInDown.duration(250).delay(Math.min(index, cap) * step).reduceMotion(ReduceMotion.System)),
    [index, step, cap, reduced],
  );
}

/** Style fragments for Reanimated CSS transitions. */
export const PRESS_TRANSITION: CSSTransitionProperties = {
  transitionProperty: ['transform', 'opacity', 'backgroundColor'],
  transitionDuration: `${PRESS_MS}ms`,
  transitionTimingFunction: EASE_OUT,
};

// `color` only exists on text styles, so the property type is widened here.
export const STATE_TRANSITION = (property: 'color' | 'borderColor' | 'opacity' | 'transform') =>
  ({
    transitionProperty: property,
    transitionDuration: `${STATE_MS}ms`,
    transitionTimingFunction: EASE_OUT,
  }) as CSSTransitionProperties<any>;
