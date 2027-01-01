/**
 * Page 6 — the page that is 3D end to end.
 *
 * Nothing here scrolls. The content sits on panels inside a room and moving the
 * camera is how you read it: wheel, a drag, or the keyboard. This file owns the
 * page half — the progress model, the input, the thin overlay, reduced motion
 * and RTL. The room itself is `scene.tsx` (another agent's file), mounted inside
 * the shared <Stage> and never given its own <Canvas>.
 *
 * Contract with scene.tsx: `Scene({ progress, active })`
 *   progress  0..1 continuous along the camera path, eased while it settles
 *   active    0..COUNT-1 index of the panel nearest the camera
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useThree } from '@react-three/fiber'
import Stage from '../../three/Stage'
import Scene from './scene'
import { useI18n } from '../../i18n'
import { projects } from '../../sections/work/projects'
import { pageCopy } from './copy'
import './styles.css'

/** The five highlights, in the order the work section lists them. */
const PANELS = projects.filter((p) => p.featured).slice(0, 5)
const COUNT = PANELS.length
const LAST = COUNT - 1

/** How far a full drag across half the screen moves the camera, in stations. */
const DRAG_SPAN = 0.5
/** Wheel: one station per ~300px of delta, so a mouse notch is a third of one. */
const WHEEL_SPAN = 300
/** Settle time of the eased move, in seconds. */
const TAU = 0.15

function useReducedMotion() {
  const [reduce, setReduce] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduce(mq.matches)
    const onChange = () => setReduce(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return reduce
}

/**
 * The camera position, in stations, eased towards its target. The animation
 * loop runs only while the camera is moving: idle costs nothing.
 */
function useRoom(instant: boolean) {
  const [progress, setProgress] = useState(0)
  const [touched, setTouched] = useState(false)
  const current = useRef(0)
  const target = useRef(0)
  const frame = useRef(0)
  const last = useRef(0)

  const animate = useCallback(
    (now: number) => {
      const dt = last.current ? Math.min(0.064, (now - last.current) / 1000) : 1 / 60
      last.current = now
      const goal = LAST ? Math.max(0, Math.min(1, target.current / LAST)) : 0
      let p = current.current
      p = instant ? goal : p + (goal - p) * (1 - Math.exp(-dt / TAU))
      if (Math.abs(goal - p) < 0.0005) p = goal
      if (p !== current.current) {
        current.current = p
        setProgress(p)
      }
      if (p === goal) {
        frame.current = 0
        last.current = 0
        return
      }
      frame.current = requestAnimationFrame(animate)
    },
    [instant],
  )

  const kick = useCallback(() => {
    if (frame.current) return
    last.current = 0
    frame.current = requestAnimationFrame(animate)
  }, [animate])

  /** Move to a station (fractional while dragging). */
  const go = useCallback(
    (station: number) => {
      const s = Math.max(0, Math.min(LAST, station))
      target.current = s
      if (instant) {
        const p = LAST ? s / LAST : 0
        current.current = p
        setProgress(p)
        return
      }
      kick()
    },
    [instant, kick],
  )

  const nudge = useCallback((delta: number) => go(target.current + delta), [go])
  const step = useCallback((dir: number) => go(Math.round(target.current) + dir), [go])
  const snap = useCallback(() => go(Math.round(target.current)), [go])
  const markTouched = useCallback(() => setTouched(true), [])

  useEffect(
    () => () => {
      if (frame.current) cancelAnimationFrame(frame.current)
    },
    [],
  )

  const active = LAST ? Math.round(progress * LAST) : 0

  return useMemo(
    () => ({ progress, active, target, go, nudge, step, snap, markTouched, touched }),
    [progress, active, go, nudge, step, snap, markTouched, touched],
  )
}

/** The shared Stage runs a still frame under reduced motion; ask it to redraw. */
function Redraw({ progress, active }: { progress: number; active: number }) {
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => {
    invalidate()
  }, [invalidate, progress, active])
  return null
}

export default function P6() {
  const { t, n, locale, isRtl } = useI18n()
  const copy = pageCopy[locale]
  const reduce = useReducedMotion()
  const { progress, active, target, go, nudge, step, snap, markTouched, touched } = useRoom(reduce)
  const idle = useRef(0)
  const drag = useRef({ on: false, y: 0, station: 0 })

  /* wheel — the whole page is the scroller, so it is captured, not ignored */
  useEffect(() => {
    const onWheel = (event: WheelEvent) => {
      if (document.querySelector('.pal')) return // the palette owns the wheel while open
      event.preventDefault()
      const unit =
        event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1
      nudge((event.deltaY * unit) / WHEEL_SPAN)
      markTouched()
      window.clearTimeout(idle.current)
      idle.current = window.setTimeout(snap, 180)
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.clearTimeout(idle.current)
    }
  }, [nudge, snap, markTouched])

  /* keys — arrows follow the reading direction, so Arabic goes left to right */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      const el = event.target as HTMLElement | null
      if (el?.closest?.('input, textarea, select, [contenteditable], [role="dialog"]')) return
      if (document.querySelector('.pal')) return

      const forward = isRtl ? 'ArrowLeft' : 'ArrowRight'
      const back = isRtl ? 'ArrowRight' : 'ArrowLeft'
      let handled = true

      switch (event.key) {
        case 'ArrowDown':
        case 'PageDown':
        case ' ':
          step(1)
          break
        case 'ArrowUp':
        case 'PageUp':
          step(-1)
          break
        case forward:
          step(1)
          break
        case back:
          step(-1)
          break
        case 'Home':
          go(0)
          break
        case 'End':
          go(LAST)
          break
        default:
          handled = false
      }

      if (handled) {
        event.preventDefault()
        markTouched()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isRtl, step, go, markTouched])

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    const el = event.target as HTMLElement
    if (el.closest('a, button')) return
    drag.current = { on: true, y: event.clientY, station: target.current }
    event.currentTarget.setPointerCapture?.(event.pointerId)
    markTouched()
  }

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current.on) return
    const span = Math.max(180, window.innerHeight * DRAG_SPAN)
    go(drag.current.station - (event.clientY - drag.current.y) / span)
  }

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current.on) return
    drag.current.on = false
    event.currentTarget.releasePointerCapture?.(event.pointerId)
    snap()
  }

  const item = PANELS[active]
  const href = item.href ?? item.repo
  const linkLabel = item.href ? t('ui.open') : t('ui.repo')

  return (
    <div
      className="p6"
      data-touched={touched ? 'true' : 'false'}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <Stage className="p6__stage">
        <Redraw progress={progress} active={active} />
        <Scene progress={progress} active={active} />
      </Stage>

      <div className="p6__ui">
        <header className="p6__head">
          <div className="p6__bar">
            <span className="p6__name mono">{t('footer.name')}</span>
            <span className="p6__room mono">
              {copy.room} · {n('06')}
            </span>
          </div>
        </header>

        <div className="p6__band">
          <article className="p6__panel" key={active} aria-live="polite">
            <p className="p6__eyebrow mono">
              {n(String(active + 1).padStart(2, '0'))} / {n(String(COUNT).padStart(2, '0'))} —{' '}
              {copy.kind[item.kind]}
            </p>
            <h1 className="p6__title">{item.name}</h1>
            {item.stack ? <p className="p6__stack mono">{item.stack}</p> : null}
            <p className="p6__desc">{isRtl ? item.descAr : item.desc}</p>
          </article>

          {/* Inside the band, never near the sheet: it has to hold at any
              portrait width, whatever the scene does with the framing. */}
          <p className="p6__hint mono">{copy.hint}</p>

          <div className="p6__foot">
            <a className="p6__open" href={href} target="_blank" rel="noreferrer">
              {linkLabel}
              <span aria-hidden="true" className="p6__open-arrow">
                ↗
              </span>
            </a>

            <nav className="p6__rail" aria-label={copy.rail}>
              {PANELS.map((panel, index) => (
                <button
                  key={panel.id}
                  type="button"
                  className="p6__dot"
                  aria-current={index === active ? 'true' : undefined}
                  aria-label={`${n(index + 1)} · ${panel.name}`}
                  onClick={() => {
                    go(index)
                    markTouched()
                  }}
                >
                  <i aria-hidden="true" />
                </button>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </div>
  )
}
