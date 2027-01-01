import { useRef, type CSSProperties } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'

export type ScrollRuleProps = {
  /** draw in the accent colour instead of the hairline grey */
  accent?: boolean
  /** where the draw finishes, as a fraction of the viewport height from the top */
  finish?: number
  className?: string
  style?: CSSProperties
}

/**
 * A rule that draws itself as it comes up the page.
 *
 * It grows from the reading edge (left in English, right in Arabic) and is tied to
 * its own position, so a page of rules draws as a sequence rather than all at once.
 * Reduced motion: the rule is simply there.
 */
export function ScrollRule({ accent = false, finish = 0.6, className, style }: ScrollRuleProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', `start ${finish}`],
  })
  const eased = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4, restDelta: 0.001 })
  const scaleX = useTransform(eased, [0, 1], [0, 1])

  const classes = ['mo-rule', accent ? 'mo-rule--accent' : '', 'mo-draw', className].filter(Boolean).join(' ')

  if (reduced) {
    return <span ref={ref} className={classes} style={style} aria-hidden="true" />
  }

  return <motion.span ref={ref} className={classes} style={{ ...style, scaleX }} aria-hidden="true" />
}

export default ScrollRule
