import { useEffect, useState, type RefObject } from 'react'
import { useReducedMotion, useMotionValue, type MotionValue } from 'motion/react'

/**
 * Whether the full motion language should run. The one place that decides, so a
 * primitive never has to think about `prefers-reduced-motion` itself.
 */
export function useMotionOn(): boolean {
  return !useReducedMotion()
}

/** A fine pointer is what a magnetic or hover-driven effect needs to make sense. */
export function usePointerFine(): boolean {
  const [fine, setFine] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia('(pointer: fine)').matches,
  )

  useEffect(() => {
    const query = window.matchMedia('(pointer: fine)')
    const onChange = () => setFine(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  return fine
}

/** Reads a CSS custom property off :root, in px, for primitives that need a number. */
export function useTokenPx(name: string, fallback: number): number {
  const [value, setValue] = useState(fallback)
  useEffect(() => {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
    const parsed = Number.parseFloat(raw)
    if (Number.isFinite(parsed)) setValue(parsed)
  }, [name, fallback])
  return value
}

/** The live width of an element in px, for motion that has to end somewhere exact. */
export function useElementWidth<T extends HTMLElement>(ref: RefObject<T | null>): number {
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const read = () => setWidth(node.getBoundingClientRect().width)
    read()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', read)
      return () => window.removeEventListener('resize', read)
    }
    const observer = new ResizeObserver(read)
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref])

  return width
}

/**
 * +1 in a left-to-right document, -1 in a right-to-left one. Motion values that
 * travel along the inline axis multiply by this, so a tick or a wipe moves the way
 * the text reads. Watches `dir` on the document, so switching language mid-session
 * flips it without a reload.
 */
export function useDirectionSign(): MotionValue<number> {
  const sign = useMotionValue(1)

  useEffect(() => {
    const read = () => sign.set(document.documentElement.dir === 'rtl' ? -1 : 1)
    read()
    const observer = new MutationObserver(read)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['dir'] })
    return () => observer.disconnect()
  }, [sign])

  return sign
}
