import { type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { motion, useMotionValue, useSpring } from 'motion/react'
import { useMotionOn, usePointerFine } from './hooks'
import { spring } from './tokens'

export type MagneticProps = {
  /** a link or a button; the primitive never renders anything else */
  as?: 'a' | 'button'
  href?: string
  target?: string
  rel?: string
  type?: 'button' | 'submit' | 'reset'
  onClick?: (event: MouseEvent<HTMLElement>) => void
  ariaLabel?: string
  className?: string
  /** how much of the pointer offset the element takes. 0.28 by default. */
  strength?: number
  /** hard cap on the pull, in px. Keeps the target from leaving its own hit area. */
  max?: number
  children: ReactNode
}

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value))

/**
 * A link or button that leans towards the pointer.
 *
 * The element itself moves, never a copy of it, so the hit area stays where the
 * label is. The pull is capped at `max` px, which is what keeps the target inside
 * its own 44px box. Off for touch (no pointer to lean towards) and off under
 * reduced motion, where it renders as a plain link that behaves normally.
 */
export function Magnetic({
  as = 'a',
  href,
  target,
  rel,
  type,
  onClick,
  ariaLabel,
  className,
  strength = 0.28,
  max = 10,
  children,
}: MagneticProps) {
  const motionOn = useMotionOn()
  const fine = usePointerFine()
  const active = motionOn && fine

  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, spring.magnetic)
  const sy = useSpring(y, spring.magnetic)

  const onMove = (event: PointerEvent<HTMLElement>) => {
    if (!active) return
    const rect = event.currentTarget.getBoundingClientRect()
    const dx = event.clientX - (rect.left + rect.width / 2)
    const dy = event.clientY - (rect.top + rect.height / 2)
    x.set(clamp(dx * strength, max))
    y.set(clamp(dy * strength, max))
  }

  const rest = () => {
    x.set(0)
    y.set(0)
  }

  const classes = ['mo-magnetic', className].filter(Boolean).join(' ')
  const handlers = {
    className: classes,
    style: { x: sx, y: sy },
    onPointerMove: onMove,
    onPointerLeave: rest,
    onBlur: rest,
    onClick,
    'aria-label': ariaLabel,
  }

  if (as === 'button') {
    return (
      <motion.button {...handlers} type={type ?? 'button'}>
        {children}
      </motion.button>
    )
  }

  return (
    <motion.a {...handlers} href={href} target={target} rel={rel}>
      {children}
    </motion.a>
  )
}

export default Magnetic
