export const BEATS = {
  /** card slides off while studio frame lifts */
  liftStart: 0.45,
  /** wires straighten into hero coordinates */
  wiresStart: 0.55,
  /** portfolio settles into view */
  heroReveal: 1.75,
  /** scroll unlocks */
  settle: 2.75,
} as const;

export const DURATIONS = {
  morph: 1.25,
  slide: 0.55,
  wires: 1.9,
  fade: 0.55,
} as const;
