/**
 * The numbers behind the motion language.
 *
 * `motion.css` mirrors these as CSS custom properties (`--mo-*`). If you change a
 * value here, change it there too: the CSS is what the non-JS primitives and the
 * reduced-motion fallbacks read, and the two must never drift.
 *
 * Durations are seconds because `motion` takes seconds; the CSS mirror is in ms.
 */

/** How long a move takes, by the job it does, not by how big it looks. */
export const duration = {
  /** press, focus ring, a value flipping */
  micro: 0.12,
  /** hover, underline, a colour change */
  small: 0.22,
  /** a block arriving, the magnetic pull settling */
  medium: 0.38,
  /** a section entering, a rule drawing across the page */
  large: 0.62,
  /** the page curtain, the first line of a section */
  scene: 1.05,
} as const

export type Bezier = [number, number, number, number]

/**
 * Four curves, four jobs. Nothing here overshoots: overshoot on type reads as
 * bounce, and this site is set in a serif.
 */
export const easing = {
  /** anything arriving: fast off the mark, long soft landing */
  out: [0.32, 0.72, 0, 1] as Bezier,
  /** anything moving while already on screen */
  inOut: [0.22, 0.61, 0.36, 1] as Bezier,
  /** anything leaving: slow to start, quick out of sight */
  in: [0.65, 0, 0.35, 1] as Bezier,
  /** masks, curtains, rules drawing: the long tail is the point */
  wipe: [0.16, 1, 0.3, 1] as Bezier,
} as const

/** Travel distances, on the same 4 / 8 / 12 / 16 scale as the spacing tokens. */
export const distance = { s: 8, m: 16, l: 32 } as const

/** Gap between siblings in a staggered group. */
export const stagger = { tight: 0.045, base: 0.07, loose: 0.11 } as const

/**
 * Two springs, both critically damped by hand. `magnetic` is the pointer
 * following a link; `settle` is anything returning to rest.
 */
export const spring = {
  magnetic: { stiffness: 220, damping: 24, mass: 0.6 },
  settle: { stiffness: 260, damping: 30, mass: 0.7 },
} as const

/** How far a scroll-linked element may travel from its rest position. */
export const drift = { s: 24, m: 48, l: 96 } as const
