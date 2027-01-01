import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { useDirectionSign, useElementWidth } from './hooks'
import { enter, group } from './presets'
import { duration, easing } from './tokens'

export type SectionBreakProps = {
  /** the number the section carries, e.g. "03". Optional. */
  index?: string
  /** a short label for what follows. Optional; the shell owns copy, this invents none. */
  label?: string
  /** label for assistive tech. Without it the seam is presentational. */
  ariaLabel?: string
  className?: string
}

const TICK = 48

/**
 * The transition between two sections.
 *
 * A hairline draws across the page from the reading edge while the index and the
 * label rise out of their own baseline, then an accent tick travels along the rule
 * as the seam crosses the viewport. It is the only element on the page that does
 * all three at once, which is what makes it read as a seam and not a divider.
 *
 * Reduced motion: the rule is drawn, the label is in place, the tick is gone.
 */
export function SectionBreak({ index, label, ariaLabel, className }: SectionBreakProps) {
  const ref = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()
  const width = useElementWidth(track)
  const sign = useDirectionSign()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const span = Math.max(0, width - TICK)
  const raw = useTransform([scrollYProgress, sign], ([progress, dir]) => (progress as number) * span * (dir as number))
  const tickX = useSpring(raw, { stiffness: 110, damping: 30, mass: 0.4, restDelta: 0.1 })

  const classes = ['mo-seam', className].filter(Boolean).join(' ')

  if (reduced) {
    return (
      <div
        className={classes}
        ref={ref}
        role={ariaLabel ? 'separator' : undefined}
        aria-label={ariaLabel}
      >
        <div className="mo-seam__inner wrap">
          <div className="mo-seam__group">
            {index ? <span className="mo-seam__index mono">{index}</span> : null}
            <span className="mo-seam__track" aria-hidden="true">
              <span className="mo-seam__line mo-draw" />
            </span>
            {label ? <span className="mo-seam__label mono">{label}</span> : null}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={classes} ref={ref} role={ariaLabel ? 'separator' : undefined} aria-label={ariaLabel}>
      <div className="mo-seam__inner wrap">
        <motion.div
          className="mo-seam__group"
          variants={group({ stagger: 0.08 })}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.6 }}
        >
          {index ? (
            <span className="mo-seam__index mono mo-mask">
              <motion.span
                className="mo-mask__inner"
                variants={enter('rise', { distance: 12, duration: duration.medium })}
              >
                {index}
              </motion.span>
            </span>
          ) : null}

          <span className="mo-seam__track" ref={track} aria-hidden="true">
            <motion.span
              className="mo-seam__line mo-draw"
              variants={enter('draw', { duration: duration.large, ease: easing.wipe })}
            />
            <motion.span className="mo-seam__tick" style={{ x: tickX }} />
          </span>

          {label ? (
            <span className="mo-seam__label mono mo-mask">
              <motion.span
                className="mo-mask__inner"
                variants={enter('rise', { distance: 12, duration: duration.medium })}
              >
                {label}
              </motion.span>
            </span>
          ) : null}
        </motion.div>
      </div>
    </div>
  )
}

export default SectionBreak
