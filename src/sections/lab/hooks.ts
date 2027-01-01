import { useEffect, useRef, useState } from 'react'

/** Reports whether the element is on screen. Pass the returned setter as `ref`. */
export function useOnScreen<T extends Element>() {
  const [el, setEl] = useState<T | null>(null)
  const [on, setOn] = useState(false)

  useEffect(() => {
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      setOn(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) setOn(e.isIntersecting)
      },
      { rootMargin: '120px 0px', threshold: 0 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [el])

  return [setEl, on] as const
}

/** Tracks an element's content box in CSS pixels. Pass the returned setter as `ref`. */
export function useSize<T extends HTMLElement>() {
  const [el, setEl] = useState<T | null>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })

  useEffect(() => {
    if (!el) return
    const read = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    read()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', read)
      return () => window.removeEventListener('resize', read)
    }
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [el])

  return [setEl, size] as const
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const read = () => setReduced(mq.matches)
    read()
    mq.addEventListener('change', read)
    return () => mq.removeEventListener('change', read)
  }, [])

  return reduced
}

/**
 * requestAnimationFrame loop that only exists while `active`.
 * dt is clamped so a backgrounded tab cannot fast-forward a simulation.
 */
export function useRaf(active: boolean, fn: (dt: number, elapsed: number) => void) {
  const cb = useRef(fn)
  cb.current = fn

  useEffect(() => {
    if (!active) return
    let raf = 0
    let last = 0
    let elapsed = 0
    const loop = (now: number) => {
      if (!last) last = now
      const dt = Math.min(0.064, Math.max(0, (now - last) / 1000))
      last = now
      elapsed += dt
      cb.current(dt, elapsed)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [active])
}

/** The page's own tokens, read once, so canvases paint in the site's colours. */
export function readTokens() {
  if (typeof window === 'undefined') {
    return { ink: '242, 238, 231', accent: '255, 74, 28', muted: '110, 106, 99' }
  }
  const s = getComputedStyle(document.documentElement)
  const rgb = (name: string, fallback: string) => {
    const v = s.getPropertyValue(name).trim()
    const m = v.match(/^#([0-9a-f]{6})$/i)
    if (!m) return fallback
    const n = parseInt(m[1], 16)
    return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`
  }
  return {
    ink: rgb('--ink', '242, 238, 231'),
    accent: rgb('--accent', '255, 74, 28'),
    muted: rgb('--muted', '110, 106, 99'),
  }
}
