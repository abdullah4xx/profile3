import type { Variants } from 'motion/react'
import { distance as dist, duration as dur, easing, stagger as gap, type Bezier } from './tokens'

/**
 * The four entrances. Every primitive in this folder is built from these, so a
 * section that uses `Reveal preset="rise"` and a section that uses a staggered
 * `Stagger preset="rise"` move identically.
 */
export type Preset = 'rise' | 'fade' | 'wipe' | 'draw'

type Options = {
  /** travel, for `rise` only */
  distance?: number
  /** override the preset's own duration */
  duration?: number
  ease?: Bezier
}

/**
 * A single element's hidden -> shown pair, as variants so it composes with
 * `Stagger`, `whileInView` and `AnimatePresence`.
 */
export function enter(preset: Preset, options: Options = {}): Variants {
  const d = options.duration ?? dur.medium
  const ease = options.ease ?? easing.out
  const travel = options.distance ?? dist.m

  switch (preset) {
    case 'fade':
      return { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: d, ease } } }
    case 'wipe':
      return {
        hidden: { clipPath: 'inset(0 0 100% 0)' },
        show: { clipPath: 'inset(0 0 0% 0)', transition: { duration: d, ease: easing.wipe } },
      }
    case 'draw':
      return {
        hidden: { scaleX: 0 },
        show: { scaleX: 1, transition: { duration: d, ease: easing.wipe } },
      }
    case 'rise':
    default:
      return {
        hidden: { opacity: 0, y: travel },
        show: { opacity: 1, y: 0, transition: { duration: d, ease } },
      }
  }
}

/** The matching exit. Exits are shorter than entrances and use the `in` curve. */
export function exit(preset: Preset, options: Options = {}): Variants {
  const d = options.duration ?? dur.small
  const travel = options.distance ?? dist.s

  switch (preset) {
    case 'fade':
      return { exit: { opacity: 0, transition: { duration: d, ease: easing.in } } }
    case 'wipe':
      return {
        exit: { clipPath: 'inset(100% 0 0 0)', transition: { duration: d, ease: easing.in } },
      }
    case 'draw':
      return { exit: { scaleX: 0, transition: { duration: d, ease: easing.in } } }
    case 'rise':
    default:
      return {
        exit: { opacity: 0, y: -travel, transition: { duration: d, ease: easing.in } },
      }
  }
}

/** A group's timing: the gap between its children and how late it starts. */
export function group(options: { stagger?: number; delay?: number } = {}): Variants {
  return {
    hidden: {},
    show: {
      transition: {
        staggerChildren: options.stagger ?? gap.base,
        delayChildren: options.delay ?? 0,
      },
    },
  }
}

/** What reduced motion gets instead: present, in place, no travel. */
export function still(): Variants {
  return { hidden: { opacity: 1 }, show: { opacity: 1 } }
}
