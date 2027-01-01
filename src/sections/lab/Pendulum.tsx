import { useCallback, useEffect, useRef, useState } from 'react'
import type { PendulumCopy } from './copy'
import Plate from './Plate'
import { readTokens, useOnScreen, useRaf, useReducedMotion, useSize } from './hooks'

const CYCLE = 126 // seconds for the whole pattern to come back to unison
const BASE = 84 // slowest period = CYCLE / BASE, one and a half seconds

type Layout = {
  w: number
  h: number
  n: number
  railY: number
  xs: number[]
  len: number[]
  period: number[]
}

export default function Pendulum({ index, c }: { index: string; c: PendulumCopy }) {
  const [setStage, size] = useSize<HTMLDivElement>()
  const [setVisible, visible] = useOnScreen<HTMLDivElement>()
  const reduced = useReducedMotion()

  const canvas = useRef<HTMLCanvasElement | null>(null)
  const layout = useRef<Layout | null>(null)
  const clock = useRef(9)
  const amp = useRef(0.34)
  const drag = useRef<{ x: number; t: number } | null>(null)
  const resumed = useRef(false)
  const timeRead = useRef<HTMLSpanElement | null>(null)
  const ampRead = useRef<HTMLSpanElement | null>(null)
  const [colors] = useState(readTokens)

  const [playing, setPlaying] = useState(() => !reduced)

  const draw = useCallback(() => {
    const cv = canvas.current
    const g = layout.current
    if (!cv || !g) return
    const ctx = cv.getContext('2d')
    if (!ctx) return
    const { ink } = colors
    const t = clock.current
    const a = amp.current

    ctx.clearRect(0, 0, g.w, g.h)
    ctx.fillStyle = `rgba(${ink}, 0.24)`
    ctx.fillRect(g.xs[0] - 8, g.railY, g.xs[g.n - 1] - g.xs[0] + 16, 1)

    ctx.strokeStyle = `rgba(${ink}, 0.22)`
    ctx.lineWidth = 1
    const bx: number[] = []
    const by: number[] = []
    for (let i = 0; i < g.n; i++) {
      const theta = a * Math.cos((2 * Math.PI * t) / g.period[i])
      const x = g.xs[i] + g.len[i] * Math.sin(theta)
      const y = g.railY + g.len[i] * Math.cos(theta)
      bx.push(x)
      by.push(y)
      ctx.beginPath()
      ctx.moveTo(g.xs[i], g.railY)
      ctx.lineTo(x, y)
      ctx.stroke()
    }

    ctx.strokeStyle = `rgba(${ink}, 0.14)`
    ctx.beginPath()
    ctx.moveTo(bx[0], by[0])
    for (let i = 1; i < g.n; i++) ctx.lineTo(bx[i], by[i])
    ctx.stroke()

    ctx.fillStyle = `rgba(${ink}, 0.92)`
    for (let i = 0; i < g.n; i++) ctx.fillRect(bx[i] - 1.5, by[i] - 1.5, 3, 3)

    if (timeRead.current) {
      const next = t.toFixed(1)
      if (timeRead.current.textContent !== next) timeRead.current.textContent = next
    }
  }, [colors])

  const build = useCallback(
    (w: number, h: number) => {
      const cv = canvas.current
      if (!cv || w < 40 || h < 40) return
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
      const ctx = cv.getContext('2d')
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const n = Math.max(9, Math.min(23, Math.round(w / 26)))
      const pad = 12
      const railY = 10
      const maxLen = Math.max(60, h - railY - 22)
      const xs: number[] = []
      const len: number[] = []
      const period: number[] = []
      const step = n > 1 ? (w - pad * 2) / (n - 1) : 0
      const slow = CYCLE / BASE
      for (let i = 0; i < n; i++) {
        const p = CYCLE / (BASE + i)
        xs.push(pad + step * i)
        period.push(p)
        len.push(maxLen * (p / slow) ** 2)
      }
      layout.current = { w, h, n, railY, xs, len, period }
      draw()
    },
    [draw],
  )

  useEffect(() => {
    build(size.w, size.h)
  }, [build, size.w, size.h])

  useRaf(visible && playing, (dt) => {
    clock.current = (clock.current + dt) % CYCLE
    draw()
  })

  const syncAmp = () => {
    if (ampRead.current) ampRead.current.textContent = String(Math.round((amp.current * 180) / Math.PI))
  }

  const nudge = (delta: number) => {
    amp.current = Math.max(0.08, Math.min(0.62, amp.current + delta))
    syncAmp()
    draw()
  }

  const reset = () => {
    clock.current = 9
    amp.current = 0.34
    syncAmp()
    draw()
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    resumed.current = playing
    setPlaying(false)
    drag.current = { x: e.clientX, t: clock.current }
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    const next = (drag.current.t + (e.clientX - drag.current.x) * 0.028) % CYCLE
    clock.current = next < 0 ? next + CYCLE : next
    draw()
  }

  const endDrag = () => {
    if (!drag.current) return
    drag.current = null
    if (resumed.current) setPlaying(true)
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault()
      setPlaying((p) => !p)
      return
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      nudge(0.04)
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      nudge(-0.04)
    } else if (e.key === 'r' || e.key === 'R') {
      e.preventDefault()
      reset()
    }
  }

  return (
    <Plate
      index={index}
      title={c.name}
      note={c.note}
      hint={c.hint}
      readout={
        <>
          <span ref={timeRead}>{clock.current.toFixed(1)}</span>s
          <span className="plate__sep"> · </span>
          <span ref={ampRead}>19</span>°
        </>
      }
      controls={
        <>
          <button type="button" className="lab-btn" onClick={() => setPlaying((p) => !p)} aria-pressed={playing}>
            {playing ? c.pause : c.play}
          </button>
          <button type="button" className="lab-btn" onClick={reset}>
            {c.reset}
          </button>
        </>
      }
      stage={
        <div
          className="lab-p"
          ref={(el) => {
            setStage(el)
            setVisible(el)
          }}
          tabIndex={0}
          role="group"
          aria-label={c.name}
          aria-describedby={`lab-hint-${index}`}
          data-hot
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={onKeyDown}
        >
          <canvas className="lab-p__canvas" ref={canvas} aria-hidden="true" />
        </div>
      }
    />
  )
}
