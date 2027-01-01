import { motion } from 'motion/react'

/**
 * The elements a motion primitive may render. A closed set on purpose: it keeps
 * `as` typed and it stops a wrapper from breaking a grid or a list it sits in.
 */
export const TAGS = {
  div: motion.div,
  section: motion.section,
  article: motion.article,
  header: motion.header,
  footer: motion.footer,
  ul: motion.ul,
  ol: motion.ol,
  li: motion.li,
  dl: motion.dl,
  figure: motion.figure,
  span: motion.span,
  p: motion.p,
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
} as const

export type Tag = keyof typeof TAGS
