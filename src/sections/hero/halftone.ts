/**
 * The halftone plate.
 *
 * A field of ink dots whose radius follows a tone curve: a soft radial gradient
 * multiplied by a slow noise cloud, so the plate reads as one deliberate bloom of
 * ink rather than as noise. Two noise grids are baked once per resize and then
 * cross-faded and sampled with a drift, so a frame costs one bilinear read per dot
 * instead of four octaves of fbm. Every dot lands in one of two Path2D fills, which
 * is what keeps a 60fps budget on a mid-range phone: no per-dot beginPath, no
 * per-dot fillStyle, no per-dot fill.
 *
 * Under the pointer the plate behaves like a lens held over wet ink: dots swell and
 * push away, and a second (accent) plate shows through the middle of the lens.
 *
 * When the visitor stays with the page, the plate registers: the monogram rises out
 * of the same dots, one letterform drawn into a cell-sized mask and added to the tone.
 */

const TAU = Math.PI * 2
const INK = '242, 238, 231'
const ACCENT = '255, 74, 28'

const hash = (x: number, y: number) => {
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}

const noise = (x: number, y: number) => {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const xf = x - xi
  const yf = y - yi
  const u = xf * xf * (3 - 2 * xf)
  const v = yf * yf * (3 - 2 * yf)
  const a = hash(xi, yi)
  const b = hash(xi + 1, yi)
  const c = hash(xi, yi + 1)
  const d = hash(xi + 1, yi + 1)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

/** Rotated per octave, so the value-noise lattice does not print as squares. */
const fbm = (x: number, y: number) => {
  let sum = 0
  let amp = 0.5
  let fx = x
  let fy = y
  for (let i = 0; i < 4; i += 1) {
    sum += amp * noise(fx, fy)
    const nx = (fx * 0.87 - fy * 0.49) * 2.03 + 31.7
    const ny = (fx * 0.49 + fy * 0.87) * 2.03 + 17.3
    fx = nx
    fy = ny
    amp *= 0.5
  }
  return sum
}

export type Halftone = {
  setRest: (on: boolean) => void
  destroy: () => void
}

export function createHalftone(canvas: HTMLCanvasElement): Halftone {
  const ctx = canvas.getContext('2d', { alpha: true })
  if (!ctx) return { setRest: () => {}, destroy: () => {} }

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

  let reduce = motionQuery.matches
  let w = 1
  let h = 1
  let cell = 12
  let cols = 1
  let rows = 1
  let gw = 1
  let gh = 1
  let gridA = new Float32Array(1)
  let gridB = new Float32Array(1)
  let mark = new Float32Array(1)
  let density = 7600
  let raf = 0
  let last = -1e9
  let ema = 5
  let dead = false
  let visible = true
  let restNow = 0
  let restTarget = 0
  let pointerX = 0.5
  let pointerY = 0.36
  let lensX = 0.5
  let lensY = 0.36
  let lensNow = 0
  let lensTarget = 0
  let lensRadius = 170
  let exC = 0.8
  let eyC = 0.4
  let exR = 0.31
  let eyR = 0.27

  const bake = () => {
    gw = cols + 3
    gh = rows + 3
    gridA = new Float32Array(gw * gh)
    gridB = new Float32Array(gw * gh)
    for (let j = 0; j < gh; j += 1) {
      for (let i = 0; i < gw; i += 1) {
        const k = j * gw + i
        gridA[k] = fbm(i * 0.082 + 13.7, j * 0.115 + 4.2)
        gridB[k] = fbm(i * 0.082 + 71.3, j * 0.115 + 88.9)
      }
    }
    bakeMark()
  }

  /** The monogram, drawn once into a canvas the size of the dot grid. */
  const bakeMark = () => {
    mark = new Float32Array(cols * rows)
    if (w < 640) return
    const off = document.createElement('canvas')
    off.width = cols
    off.height = rows
    const octx = off.getContext('2d')
    if (!octx) return

    const size = Math.min(Math.min(w, h) * 0.44, 500)
    const halfH = size / cell / 2
    const halfW = halfH * 0.62
    const mx = (w * 0.8) / cell
    const my = (h * 0.4) / cell

    octx.filter = 'blur(1.4px)'
    octx.lineCap = 'round'
    octx.lineJoin = 'round'
    octx.strokeStyle = '#fff'
    octx.lineWidth = Math.max(1.6, halfW * 0.5)

    octx.beginPath()
    octx.moveTo(mx - halfW, my + halfH)
    octx.lineTo(mx, my - halfH)
    octx.lineTo(mx + halfW, my + halfH)
    octx.stroke()

    octx.beginPath()
    octx.moveTo(mx - halfW * 0.5, my + halfH * 0.16)
    octx.lineTo(mx + halfW * 0.5, my + halfH * 0.16)
    octx.stroke()

    const data = octx.getImageData(0, 0, cols, rows).data
    for (let k = 0; k < cols * rows; k += 1) mark[k] = data[k * 4 + 3] / 255
  }

  const sample = (grid: Float32Array, x: number, y: number) => {
    const cx = x < 0 ? 0 : x > gw - 1.002 ? gw - 1.002 : x
    const cy = y < 0 ? 0 : y > gh - 1.002 ? gh - 1.002 : y
    const x0 = cx | 0
    const y0 = cy | 0
    const fx = cx - x0
    const fy = cy - y0
    const i0 = y0 * gw + x0
    const i1 = i0 + gw
    const top = grid[i0] + (grid[i0 + 1] - grid[i0]) * fx
    const bottom = grid[i1] + (grid[i1 + 1] - grid[i1]) * fx
    return top + (bottom - top) * fy
  }

  const resize = () => {
    const rect = canvas.getBoundingClientRect()
    w = Math.max(1, Math.round(rect.width))
    h = Math.max(1, Math.round(rect.height))
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    cell = Math.max(9, Math.sqrt((w * h) / density))
    cols = Math.ceil(w / cell) + 1
    rows = Math.ceil(h / cell) + 1
    lensRadius = Math.max(96, Math.min(w, h) * 0.24)
    if (w < 640) {
      exC = 0.82
      eyC = 0.38
      exR = 0.42
      eyR = 0.3
    } else {
      exC = 0.8
      eyC = 0.4
      exR = 0.31
      eyR = 0.27
    }
    bake()
  }

  const draw = (time: number) => {
    const started = performance.now()
    ctx.clearRect(0, 0, w, h)

    const t = time * 0.001
    const still = reduce ? 1 : 0
    const blend = 0.5 + 0.5 * Math.sin(t * 0.19 + 0.7)
    const ox = 1 + (lensX - 0.5) * 2.6 + Math.sin(t * 0.16) * 1.1 * (1 - still)
    const oy = 1 + (lensY - 0.5) * 2.2 + Math.cos(t * 0.12) * 0.8 * (1 - still)

    const lensPX = lensX * w
    const lensPY = lensY * h
    const lensR2 = lensRadius * lensRadius
    const lensOn = lensNow > 0.01 && !reduce
    const lift = 1 + restNow * 0.12
    const cellHalf = cell * 0.5
    const inkUp = restNow > 0.02

    const ink = new Path2D()
    const hot = new Path2D()

    for (let j = 0; j < rows; j += 1) {
      const cy = j * cell + cellHalf
      const ny = cy / h
      const ey = (ny - eyC) / eyR
      const ey2 = ey * ey
      for (let i = 0; i < cols; i += 1) {
        const cx = i * cell + cellHalf
        const nx = cx / w
        const ex = (nx - exC) / exR
        let fall = 1 - (ex * ex + ey2)
        if (fall <= 0.02) continue
        fall *= Math.sqrt(fall)

        const a = sample(gridA, i + ox, j + oy)
        const b = sample(gridB, i + ox, j + oy)
        const v = a + (b - a) * blend
        const cloud = 0.5 + 0.9 * sample(gridA, (i + ox) * 0.19 + 3, (j + oy) * 0.19 + 7)

        let tone = fall * cloud * (0.32 + 0.46 * v) * lift
        if (inkUp) tone += mark[j * cols + i] * restNow * 0.5
        if (tone > 1) tone = 1
        if (tone < 0.05) continue

        let px = cx
        let py = cy
        let f = 0
        if (lensOn) {
          const dx = cx - lensPX
          const dy = cy - lensPY
          const d2 = dx * dx + dy * dy
          if (d2 < lensR2) {
            const d = Math.sqrt(d2) || 1
            const q = 1 - d / lensRadius
            f = q * q * lensNow
            const push = f * cell * 0.5
            px += (dx / d) * push
            py += (dy / d) * push
          }
        }

        const r = cell * (0.035 + 0.3 * tone) * (1 + f * 1.6)
        ink.moveTo(px + r, py)
        ink.arc(px, py, r, 0, TAU)

        if (f > 0.08) {
          const hr = r * (f - 0.08) * 1.35
          if (hr > 0.45) {
            hot.moveTo(px + hr, py)
            hot.arc(px, py, hr, 0, TAU)
          }
        }
      }
    }

    ctx.fillStyle = `rgba(${INK}, ${(0.5 + restNow * 0.1).toFixed(3)})`
    ctx.fill(ink)
    ctx.fillStyle = `rgba(${ACCENT}, 0.3)`
    ctx.fill(hot)

    const spent = performance.now() - started
    ema = ema * 0.88 + spent * 0.12
    if (ema > 11 && density > 2600) {
      density *= 0.6
      resize()
    }
  }

  const frame = (time: number) => {
    if (dead) return
    raf = requestAnimationFrame(frame)
    if (!visible) return
    if (ema > 10 && time - last < 32) return
    last = time

    restNow += (restTarget - restNow) * 0.05
    lensNow += (lensTarget - lensNow) * 0.09
    lensX += (pointerX - lensX) * 0.12
    lensY += (pointerY - lensY) * 0.12

    draw(time)
  }

  const onPointer = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return
    pointerX = event.clientX / window.innerWidth
    pointerY = event.clientY / window.innerHeight
    lensTarget = 1
  }

  const onLeave = () => {
    lensTarget = 0
  }

  const start = () => {
    if (reduce) {
      restNow = 1
      lensNow = 0
      draw(4200)
      return
    }
    raf = requestAnimationFrame(frame)
    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('pointerout', onLeave, { passive: true })
  }

  const stop = () => {
    cancelAnimationFrame(raf)
    raf = 0
    window.removeEventListener('pointermove', onPointer)
    window.removeEventListener('pointerout', onLeave)
  }

  resize()
  start()

  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0]?.isIntersecting ?? true
    },
    { threshold: 0 },
  )
  io.observe(canvas)

  let resizeRaf = 0
  const ro = new ResizeObserver(() => {
    cancelAnimationFrame(resizeRaf)
    resizeRaf = requestAnimationFrame(() => {
      resize()
      if (reduce) draw(4200)
    })
  })
  ro.observe(canvas)

  const onMotionChange = () => {
    reduce = motionQuery.matches
    stop()
    start()
  }
  motionQuery.addEventListener('change', onMotionChange)

  return {
    setRest: (on: boolean) => {
      restTarget = on ? 1 : 0
    },
    destroy: () => {
      dead = true
      stop()
      cancelAnimationFrame(resizeRaf)
      io.disconnect()
      ro.disconnect()
      motionQuery.removeEventListener('change', onMotionChange)
    },
  }
}
