import { useCallback, useEffect, useMemo, useRef } from 'react'
import type { WeightCopy } from './copy'
import Plate from './Plate'
import { useOnScreen, useRaf, useReducedMotion } from './hooks'

type Unit = { ch: string; space: boolean }

/**
 * A line of the sans whose weight follows a light.
 * One span per letter (or per word in Arabic, where splitting would break the joins),
 * each one written straight to the DOM from the frame loop so React never re-renders.
 */
export default function Weight({ index, c }: { index: string; c: WeightCopy }) {
  const units = useMemo<Unit[]>(() => {
    const out: Unit[] = []
    const words = c.specimen.split(' ')
    if (c.unit === 'word') {
      words.forEach((w, i) => out.push({ ch: w, space: i < words.length - 1 }))
      return out
    }
    words.forEach((w, i) => {
      const letters = Array.from(w)
      letters.forEach((ch, j) => out.push({ ch, space: i < words.length - 1 && j === letters.length - 1 }))
    })
    return out
  }, [c.specimen, c.unit])

  const host = useRef<HTMLDivElement | null>(null)
  const line = useRef<HTMLParagraphElement | null>(null)
  const nodes = useRef<(HTMLSpanElement | null)[]>([])
  const boxes = useRef<{ x: number; y: number }[]>([])
  const geom = useRef({ x: 0, y: 0, w: 0, h: 0 })
  const light = useRef({ x: 0, y: 0 })
  const target = useRef<{ x: number; y: number } | null>(null)
  const holdUntil = useRef(0)
  const applied = useRef<number[]>([])
  const read = useRef<HTMLSpanElement | null>(null)

  const reduced = useReducedMotion()
  const [setStage, onScreen] = useOnScreen<HTMLDivElement>()

  const measure = useCallback(() => {
    const para = line.current
    if (!para) return
    geom.current = { x: para.offsetLeft, y: para.offsetTop, w: para.offsetWidth, h: para.offsetHeight }
    boxes.current = nodes.current.map((el) =>
      el
        ? { x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2 }
        : { x: -999, y: -999 },
    )
    if (!light.current.x && !light.current.y) {
      light.current = { x: geom.current.x + geom.current.w / 2, y: geom.current.y + geom.current.h / 2 }
    }
  }, [])

  useEffect(() => {
    const stage = host.current
    if (!stage) return
    measure()
    const ro = new ResizeObserver(() => measure())
    ro.observe(stage)
    if (document.fonts) document.fonts.ready.then(() => measure()).catch(() => undefined)
    return () => ro.disconnect()
  }, [measure, units])

  const paint = useCallback(
    (lx: number, ly: number) => {
      const span = c.max - c.min
      const radius = Math.max(96, Math.min(300, Math.max(geom.current.w, geom.current.h) * 0.4))
      let peak = c.min
      for (let i = 0; i < boxes.current.length; i++) {
        const el = nodes.current[i]
        if (!el) continue
        const b = boxes.current[i]
        const d = Math.hypot(b.x - lx, b.y - ly)
        let k = 1 - Math.min(1, d / radius)
        k = k * k * (3 - 2 * k)
        const w = c.min + span * k
        if (w > peak) peak = w
        const was = applied.current[i]
        if (was === undefined || Math.abs(was - w) > 0.35) {
          el.style.fontVariationSettings = `"wght" ${w.toFixed(1)}`
          el.style.fontWeight = String(Math.round(w))
          applied.current[i] = w
        }
      }
      if (read.current) {
        const next = String(Math.round(peak))
        if (read.current.textContent !== next) read.current.textContent = next
      }
    },
    [c.min, c.max],
  )

  useRaf(onScreen, (dt, elapsed) => {
    const now = performance.now()
    const g = geom.current
    let x = light.current.x
    let y = light.current.y

    if (target.current) {
      const ease = Math.min(1, dt * 15)
      x += (target.current.x - x) * ease
      y += (target.current.y - y) * ease
    } else if (!reduced && now > holdUntil.current && g.w > 0) {
      const rest = {
        x: g.x + g.w * (0.5 + 0.36 * Math.sin(elapsed * 0.21)),
        y: g.y + g.h * (0.5 + 0.3 * Math.sin(elapsed * 0.147 + 1.2)),
      }
      const ease = Math.min(1, dt * 2.4)
      x += (rest.x - x) * ease
      y += (rest.y - y) * ease
    }

    light.current = { x, y }
    paint(x, y)
  })

  const move = (clientX: number, clientY: number) => {
    const stage = host.current
    if (!stage) return
    const r = stage.getBoundingClientRect()
    target.current = { x: clientX - r.left, y: clientY - r.top }
    holdUntil.current = performance.now() + 2600
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 8 : 24
    const from = target.current ?? light.current
    let next = { x: from.x, y: from.y }
    if (e.key === 'ArrowLeft') next.x -= step
    else if (e.key === 'ArrowRight') next.x += step
    else if (e.key === 'ArrowUp') next.y -= step
    else if (e.key === 'ArrowDown') next.y += step
    else if (e.key === 'Home') next = { x: geom.current.x + geom.current.w / 2, y: geom.current.y + geom.current.h / 2 }
    else return
    e.preventDefault()
    target.current = next
    holdUntil.current = performance.now() + 6000
  }

  return (
    <Plate
      index={index}
      title={c.name}
      note={c.note}
      hint={c.hint}
      readout={
        <>
          {c.axis} <span ref={read}>{c.min}</span>
        </>
      }
      stage={
        <div
          className="lab-w"
          ref={(el) => {
            host.current = el
            setStage(el)
          }}
          tabIndex={0}
          role="group"
          aria-label={c.name}
          aria-describedby={`lab-hint-${index}`}
          data-hot
          onPointerMove={(e) => move(e.clientX, e.clientY)}
          onPointerDown={(e) => move(e.clientX, e.clientY)}
          onPointerLeave={() => {
            target.current = null
            holdUntil.current = performance.now() + 1400
          }}
          onBlur={() => {
            target.current = null
            holdUntil.current = performance.now() + 900
          }}
          onKeyDown={onKeyDown}
        >
          <p className="lab-w__line" ref={line}>
            {units.map((u, i) => (
              <span
                className="lab-w__l"
                key={`${i}-${u.ch}`}
                ref={(el) => {
                  nodes.current[i] = el
                }}
              >
                {u.ch}
                {u.space ? ' ' : ''}
              </span>
            ))}
          </p>
        </div>
      }
    />
  )
}
