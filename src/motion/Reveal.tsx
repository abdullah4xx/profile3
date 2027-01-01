import type { CSSProperties, ReactNode } from 'react'
import { useReducedMotion } from 'motion/react'
import { enter, type Preset } from './presets'
import { TAGS, type Tag } from './tags'

export type RevealProps = {
  /** element to render; defaults to a div so it can wrap anything */
  as?: Tag
  /** how it arrives. `rise` for blocks, `fade` for images, `wipe` for rules and frames */
  preset?: Preset
  /** seconds of delay, for hand-tuned sequences */
  delay?: number
  /** travel in px, `rise` only */
  distance?: number
  duration?: number
  /** animate once (default) or every time it comes back into view */
  once?: boolean
  /** how much of the element must be visible before it starts */
  amount?: number
  className?: string
  style?: CSSProperties
  id?: string
  children: ReactNode
}

/**
 * An element that arrives when it is scrolled into view.
 *
 * This is the JavaScript counterpart of the shell's `.reveal` / `useReveal` pair:
 * that one is CSS-only and is right for static content, this one is for anything
 * that needs a preset, a delay or orchestration with siblings. Do not put both on
 * one element.
 */
export function Reveal({
  as = 'div',
  preset = 'rise',
  delay = 0,
  distance,
  duration: overridden,
  once = true,
  amount = 0.2,
  className,
  style,
  id,
  children,
}: RevealProps) {
  const reduced = useReducedMotion()
  const Comp = TAGS[as] as typeof TAGS.div

  if (reduced) {
    return (
      <Comp className={className} style={style} id={id}>
        {children}
      </Comp>
    )
  }

  return (
    <Comp
      className={className}
      style={style}
      id={id}
      variants={enter(preset, { distance, duration: overridden })}
      initial="hidden"
      whileInView="show"
      viewport={{ once, amount, margin: '0px 0px -10% 0px' }}
      transition={{ delay }}
    >
      {children}
    </Comp>
  )
}

export default Reveal
