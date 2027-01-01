import { useRef, type CSSProperties, type ReactNode } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'

export type ScrollDriftProps = {
  children: ReactNode
  /** how far it travels in px, total. Positive drifts up as the page scrolls down. */
  distance?: number
  axis?: 'x' | 'y'
  /** 0 turns the smoothing off, 1 is very soft. 0.15 by default. */
  smooth?: number
  className?: string
  style?: CSSProperties
}

/**
 * Scroll-linked drift: the element moves against the page as it passes.
 *
 * Tied to the element's own position, not to the scroll offset of the document, so
 * it stays correct whatever else is on the page. Springs smooth the raw progress so
 * a trackpad flick does not snap. Under reduced motion the element sits still and
 * the hook still runs, so the layout never changes.
 */
export function ScrollDrift({
  children,
  distance = 48,
  axis = 'y',
  smooth = 0.15,
  className,
  style,
}: ScrollDriftProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const raw = useTransform(scrollYProgress, [0, 1], [distance, -distance])
  const value = useSpring(raw, { stiffness: 90, damping: 26, mass: 0.5, restDelta: 0.001 })

  if (reduced) {
    return (
      <div ref={ref} className={className} style={style}>
        {children}
      </div>
    )
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ ...style, ...(axis === 'y' ? { y: value } : { x: value }) }}
    >
      {children}
    </motion.div>
  )
}

export default ScrollDrift
