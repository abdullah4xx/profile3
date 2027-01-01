import { createContext, useContext, type CSSProperties, type ReactNode } from 'react'
import { useReducedMotion } from 'motion/react'
import { enter, group, type Preset } from './presets'
import { TAGS, type Tag } from './tags'
import { stagger as gaps } from './tokens'

type Group = { preset: Preset }

const GroupCtx = createContext<Group | null>(null)

export type StaggerProps = {
  as?: Tag
  /** the preset every item uses, unless an item overrides it */
  preset?: Preset
  /** seconds between items */
  stagger?: number
  /** seconds before the first item */
  delay?: number
  once?: boolean
  amount?: number
  className?: string
  style?: CSSProperties
  id?: string
  children: ReactNode
}

/**
 * A group that arrives one item at a time, and restarts as a group. Items must be
 * `StaggerItem` (or a motion element carrying the same variants) to join in.
 */
export function Stagger({
  as = 'div',
  preset = 'rise',
  stagger = gaps.base,
  delay = 0,
  once = true,
  amount = 0.15,
  className,
  style,
  id,
  children,
}: StaggerProps) {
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
    <GroupCtx.Provider value={{ preset }}>
      <Comp
        className={className}
        style={style}
        id={id}
        variants={group({ stagger, delay })}
        initial="hidden"
        whileInView="show"
        viewport={{ once, amount, margin: '0px 0px -8% 0px' }}
      >
        {children}
      </Comp>
    </GroupCtx.Provider>
  )
}

export type StaggerItemProps = {
  as?: Tag
  preset?: Preset
  distance?: number
  className?: string
  style?: CSSProperties
  children: ReactNode
}

/** One member of a `Stagger`. Inherits the group's preset and timing. */
export function StaggerItem({
  as = 'div',
  preset,
  distance,
  className,
  style,
  children,
}: StaggerItemProps) {
  const reduced = useReducedMotion()
  const context = useContext(GroupCtx)
  const Comp = TAGS[as] as typeof TAGS.div

  if (reduced) {
    return (
      <Comp className={className} style={style}>
        {children}
      </Comp>
    )
  }

  return (
    <Comp className={className} style={style} variants={enter(preset ?? context?.preset ?? 'rise', { distance })}>
      {children}
    </Comp>
  )
}

export default Stagger
