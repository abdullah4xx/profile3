import { useCallback, useEffect, useRef, useState } from 'react'
import type { LatticeCopy } from './copy'
import Plate from './Plate'
import { readTokens, useOnScreen, useRaf, useReducedMotion, useSize } from './hooks'

const RULES = [30, 90, 110]
const RATE = 26 // rows per second

/**
 * One scanline of a word seeds a one-dimensional cellular automaton.
 * The grid is kept as bytes, one per cell, and painted through a single
 * ImageData the size of the grid, then scaled up without smoothing.
 */
export default function Lattice({ index, c }: { index: string; c: LatticeCopy }) {
  const [setStage, size] = useSize<HTMLDivElement>()
  const [setVisible, visible] = useOnScreen<HTMLDivElement>()
  const reduced = useReducedMotion()
  const [colors] = useState(readTokens)

  const canvas = useRef<HTMLCanvasElement | null>(null)
  const grid = useRef<Uint8Array>(new Uint8Array(0))
  const cols = useRef(0)
  const rows = useRef(0)
  const head = useRef(0)
  const gen = useRef(0)
  const acc = useRef(0)
  const image = useRef<ImageData | null>(null)
  const buffer = useRef<HTMLCanvasElement | null>(null)
  const genRead = useRef<HTMLSpanElement | null>(null)

  const [word, setWord] = useState(c.word)
  const [rule, setRule] = useState(RULES[0])
  const [playing, setPlaying] = useState(() => !reduced)

  const step = useCallback(() => {
    const g = grid.current
    const C = cols.current
    const R = rows.current
    if (!g.length || !C || !R) return
    const prev = (head.current - 1 + R) % R
    const next = head.current
    for (let x = 0; x < C; x++) {
      const l = g[prev * C + (x === 0 ? C - 1 : x - 1)]
      const m = g[prev * C + x]
      const r = g[prev * C + (x === C - 1 ? 0 : x + 1)]
      g[next * C + x] = (rule >> ((l << 2) | (m << 1) | r)) & 1
    }
    head.current = (next + 1) % R
    gen.current += 1
  }, [rule])

  const render = useCallback(() => {
    const cv = canvas.current
    const img = image.current
    const g = grid.current
    const C = cols.current
    const R = rows.current
    if (!cv || !img || !C || !R || !g.length) return
    const ctx = cv.getContext('2d')
    if (!ctx) return

    const ink = colors.ink.split(',').map(Number)
    const accent = colors.accent.split(',').map(Number)
    const d = img.data
    const grown = Math.min(gen.current, R)
    const full = gen.current >= R
    const newest = full ? R - 1 : grown - 1

    for (let row = 0; row < R; row++) {
      const src = full ? (head.current + row) % R : row
      const isNewest = row === newest
      const age = full ? (R - 1 - row) / R : (newest - row) / Math.max(1, R)
      const alpha = Math.round(255 * Math.max(0.05, 0.78 - 0.74 * age))
      const cr = isNewest ? accent[0] : ink[0]
      const cg = isNewest ? accent[1] : ink[1]
      const cb = isNewest ? accent[2] : ink[2]
      const base = src * C
      for (let x = 0; x < C; x++) {
        const o = (row * C + x) * 4
        if (g[base + x]) {
          d[o] = cr
          d[o + 1] = cg
          d[o + 2] = cb
          d[o + 3] = alpha
        } else {
          d[o + 3] = 0
        }
      }
    }

    let buf = buffer.current
    if (!buf) {
      buf = document.createElement('canvas')
      buffer.current = buf
    }
    if (buf.width !== C || buf.height !== R) {
      buf.width = C
      buf.height = R
    }
    const bctx = buf.getContext('2d')
    if (!bctx) return
    bctx.putImageData(img, 0, 0)

    ctx.imageSmoothingEnabled = false
    ctx.clearRect(0, 0, cv.width, cv.height)
    ctx.drawImage(buf, 0, 0, C, R, 0, 0, cv.width, cv.height)

    if (genRead.current) {
      const next = String(gen.current).padStart(4, '0')
      if (genRead.current.textContent !== next) genRead.current.textContent = next
    }
  }, [colors])

  const build = useCallback((fill: number) => {
    const cv = canvas.current
    const w = size.w
    const h = size.h
    if (!cv || w < 40 || h < 40) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const devW = Math.round(w * dpr)
    const devH = Math.round(h * dpr)
    cv.width = devW
    cv.height = devH
    const cell = Math.max(2, Math.round(5 * dpr))
    const C = Math.max(60, Math.floor(devW / cell))
    const R = Math.max(30, Math.floor(devH / cell))

    cols.current = C
    rows.current = R
    grid.current = new Uint8Array(C * R)
    image.current = new ImageData(C, R)
    acc.current = 0
    gen.current = 0

    const seed = seedRow(word.trim() || c.word, C)
    grid.current.set(seed, 0)
    head.current = 1
    const warm = Math.max(3, Math.round(R * fill))
    for (let i = 0; i < warm; i++) step()
    render()
  }, [size.w, size.h, word, c.word, step, render])

  const lastSize = useRef({ w: 0, h: 0 })
  useEffect(() => {
    const resized = lastSize.current.w !== size.w || lastSize.current.h !== size.h
    lastSize.current = { w: size.w, h: size.h }
    const fill = resized ? 0.5 : 0.06
    const id = window.setTimeout(() => build(fill), 70)
    return () => window.clearTimeout(id)
  }, [build, size.w, size.h])

  useEffect(() => {
    if (!document.fonts) return
    document.fonts.ready.then(() => build(0.5)).catch(() => undefined)
  }, [build])

  useRaf(visible && playing, (dt) => {
    acc.current += dt
    const dur = 1 / RATE
    let moved = 0
    while (acc.current >= dur && moved < 3) {
      step()
      acc.current -= dur
      moved += 1
    }
    if (moved) render()
  })

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault()
      setPlaying((p) => !p)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      setPlaying(false)
      step()
      render()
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
          rule {rule}
          <span className="plate__sep"> · </span>
          gen <span ref={genRead} />
        </>
      }
      controls={
        <>
          <input
            className="lab-l__input"
            value={word}
            onChange={(e) => {
              setWord(e.target.value.slice(0, 16))
              if (!reduced) setPlaying(true)
            }}
            placeholder={c.placeholder}
            spellCheck={false}
            autoComplete="off"
            dir="auto"
            aria-label={c.seed}
          />
          <button type="button" className="lab-btn" onClick={() => setPlaying((p) => !p)} aria-pressed={playing}>
            {playing ? c.pause : c.play}
          </button>
          <button
            type="button"
            className="lab-btn"
            onClick={() => {
              setPlaying(false)
              step()
              render()
            }}
          >
            {c.step}
          </button>
          <span className="lab-l__rules" role="group" aria-label={c.rule}>
            {RULES.map((r) => (
              <button
                key={r}
                type="button"
                className="lab-btn lab-btn--num"
                aria-pressed={rule === r}
                onClick={() => setRule(r)}
              >
                {r}
              </button>
            ))}
          </span>
        </>
      }
      stage={
        <div
          className="lab-l"
          ref={(el) => {
            setStage(el)
            setVisible(el)
          }}
          tabIndex={0}
          role="group"
          aria-label={c.name}
          aria-describedby={`lab-hint-${index}`}
          data-hot
          onKeyDown={onKeyDown}
        >
          <canvas className="lab-l__canvas" ref={canvas} aria-hidden="true" />
        </div>
      }
    />
  )
}

/** Renders the word once, then keeps the scanline with the most ink in it. */
function seedRow(text: string, width: number): Uint8Array {
  const row = new Uint8Array(width)
  const cv = document.createElement('canvas')
  cv.width = width
  cv.height = 72
  const ctx = cv.getContext('2d', { willReadFrequently: true })
  if (!ctx) return row
  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  let fontSize = 64
  const font = (s: number) => `600 ${s}px "Inter Tight", "Noto Naskh Arabic", system-ui, sans-serif`
  ctx.font = font(fontSize)
  while (fontSize > 10 && ctx.measureText(text).width > width * 0.9) {
    fontSize -= 2
    ctx.font = font(fontSize)
  }
  ctx.fillText(text, width / 2, 36)
  const data = ctx.getImageData(0, 0, width, 72).data

  let bestY = 36
  let bestCount = -1
  for (let y = 14; y < 58; y++) {
    let n = 0
    for (let x = 0; x < width; x++) if (data[(y * width + x) * 4 + 3] > 120) n++
    if (n > bestCount) {
      bestCount = n
      bestY = y
    }
  }
  for (let x = 0; x < width; x++) row[x] = data[(bestY * width + x) * 4 + 3] > 120 ? 1 : 0

  const sum = row.reduce((a, b) => a + b, 0)
  if (sum < 4 || sum > width * 0.62) {
    row.fill(0)
    row[width >> 1] = 1
  }
  return row
}
