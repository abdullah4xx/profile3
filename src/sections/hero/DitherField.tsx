import { useEffect, useRef } from 'react'

export default function DitherField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 1
    let h = 1
    let cell = 11
    let cols = 1
    let rows = 1
    let raf = 0
    let last = 0
    let px = 0
    let py = 0
    let mx = 0
    let my = 0
    let visible = true
    let dead = false

    const hash = (x: number, y: number) => {
      let n = Math.imul(x, 374761393) + Math.imul(y, 668265263)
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
      return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v
    }

    const fbm = (x: number, y: number) => {
      let v = 0
      let amp = 0.5
      let f = 1
      for (let i = 0; i < 4; i += 1) {
        v += amp * noise(x * f, y * f)
        f *= 2.03
        amp *= 0.5
      }
      return v
    }

    const resize = () => {
      const r = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = Math.max(1, Math.round(r.width))
      h = Math.max(1, Math.round(r.height))
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cell = w < 700 ? 9 : 11
      cols = Math.ceil(w / cell) + 1
      rows = Math.ceil(h / cell) + 1
    }

    const draw = (time: number) => {
      ctx.clearRect(0, 0, w, h)
      const drift = time * 0.000045
      for (let j = 0; j < rows; j += 1) {
        for (let i = 0; i < cols; i += 1) {
          const nx = i * 0.052 + mx
          const ny = j * 0.074 + my
          let v = fbm(nx + drift * 1.3, ny - drift * 0.8)
          v = (v - 0.3) * 2.2
          if (v <= 0.03) continue

          const cx = i * cell + cell / 2
          const cy = j * cell + cell / 2
          const dx = (cx - w * 0.74) / Math.max(w, 1)
          const dy = (cy - h * 0.34) / Math.max(h, 1)
          const fall = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) * 1.75)
          const a = Math.min(1, v * fall * 1.7)
          if (a < 0.04) continue

          const radius = cell * 0.44 * a
          ctx.beginPath()
          ctx.arc(cx, cy, radius, 0, 6.283185)
          ctx.fillStyle = `rgba(242,238,231,${(a * 0.55).toFixed(3)})`
          ctx.fill()
        }
      }
    }

    const loop = (time: number) => {
      if (dead) return
      raf = requestAnimationFrame(loop)
      if (!visible) return
      if (time - last < 33) return
      last = time
      mx += (px - mx) * 0.04
      my += (py - my) * 0.04
      draw(time)
    }

    const onPointer = (e: PointerEvent) => {
      px = (e.clientX / window.innerWidth - 0.5) * 0.9
      py = (e.clientY / window.innerHeight - 0.5) * 0.9
    }

    resize()
    draw(performance.now())
    if (reduce) {
      // static frame only
    } else {
      raf = requestAnimationFrame(loop)
      window.addEventListener('pointermove', onPointer, { passive: true })
    }

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0 },
    )
    io.observe(canvas)

    const ro = new ResizeObserver(() => {
      resize()
      draw(performance.now())
    })
    ro.observe(canvas)

    return () => {
      dead = true
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('pointermove', onPointer)
    }
  }, [])

  return <canvas className="hero__field" ref={canvasRef} aria-hidden="true" />
}
