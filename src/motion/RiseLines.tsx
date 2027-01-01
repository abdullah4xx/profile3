import type { CSSProperties } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { enter, group } from './presets'
import { TAGS, type Tag } from './tags'
import { duration as dur, stagger as gaps } from './tokens'

export type RiseLinesProps = {
  /** one string per line. The caller decides the breaks; nothing is measured. */
  lines: string[]
  as?: Tag
  className?: string
  style?: CSSProperties
  /** seconds between lines */
  stagger?: number
  delay?: number
  /** seconds per line */
  duration?: number
  id?: string
}

/**
 * Type that rises out of its own baseline, one line at a time.
 *
 * Every line sits in an overflow-hidden box, so the glyphs are clipped rather than
 * faded, which is what makes a heading feel set rather than revealed. Pass the
 * lines yourself: a heading that re-flows at another width keeps the breaks you
 * chose, and nothing is measured on mount.
 */
export function RiseLines({
  lines,
  as = 'h2',
  className,
  style,
  stagger = gaps.base,
  delay = 0,
  duration: perLine,
  id,
}: RiseLinesProps) {
  const reduced = useReducedMotion()
  const Comp = TAGS[as] as typeof TAGS.div
  const className2 = className ? `${className}` : undefined

  if (reduced) {
    return (
      <Comp className={className2} style={style} id={id}>
        {lines.map((line, i) => (
          <span className="mo-line" key={`${i}-${line}`}>
            <span className="mo-line__inner">{line}</span>
          </span>
        ))}
      </Comp>
    )
  }

  return (
    <Comp
      className={className2}
      style={style}
      id={id}
      variants={group({ stagger, delay })}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.4, margin: '0px 0px -10% 0px' }}
    >
      {lines.map((line, i) => (
        <span className="mo-line" key={`${i}-${line}`}>
          <motion.span
            className="mo-line__inner"
            variants={enter('rise', { distance: 26, duration: perLine ?? dur.large })}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Comp>
  )
}

export default RiseLines
