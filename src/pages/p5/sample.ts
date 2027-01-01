/**
 * Turn set text into points.
 *
 * The browser lays the text out for us: fillText handles kerning, ligatures and
 * Arabic shaping (Aref Ruqaa joins letters exactly as it does on the page), so
 * the cloud is a sample of real type, not of a guessed glyph path. One pass
 * counts the lit pixels, the second walks a grid sized to land near the point
 * budget and jitters each point inside its cell so the field reads as dust
 * rather than as a grid.
 *
 * Coordinates come back normalised: height 1, width = aspect, centred on 0.
 */

export type Cloud = {
  /** xyz per point, flat. */
  positions: Float32Array
  count: number
  /** width / height of the sampled block. */
  aspect: number
}

export type Line = {
  text: string
  /** px on the measuring canvas; only the ratio between lines matters. */
  size: number
  weight?: number
}

/** Deterministic noise, so a rebuild produces the same cloud. */
function random(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function fontOf(line: Line, family: string) {
  return `${line.weight ?? 400} ${line.size}px ${family}`
}

export async function sampleText(
  lines: Line[],
  family: string,
  options: { budget?: number; direction?: 'ltr' | 'rtl'; seed?: number; maxArea?: number } = {},
): Promise<Cloud | null> {
  if (typeof document === 'undefined' || lines.length === 0) return null
  const budget = options.budget ?? 42000

  // The face has to be in memory before it is measured, or the first paint of
  // the cloud would use the fallback's metrics.
  try {
    await Promise.all(lines.map((line) => document.fonts.load(fontOf(line, family), line.text)))
    await document.fonts.ready
  } catch {
    /* a font that will not load falls back; the sample is still valid */
  }

  // Sample at a higher resolution than the text is measured at. One point per
  // pixel is the ceiling of a grid walk, so a calligraphic face drawn at its
  // layout size runs out of pixels along its hairlines long before it runs out
  // of budget. Capped so a phone never allocates a huge bitmap.
  const maxArea = options.maxArea ?? 6_000_000

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return null

  const gap = lines.length > 1 ? lines[0].size * 0.1 : 0
  const widths: number[] = []
  for (const line of lines) {
    ctx.font = fontOf(line, family)
    widths.push(ctx.measureText(line.text).width)
  }
  const widest = Math.max(...widths)
  const pad = Math.max(...lines.map((l) => l.size)) * 0.14
  const height = lines.reduce((sum, l) => sum + l.size * 1.02, 0) + gap * (lines.length - 1)

  const baseWidth = widest + pad * 2
  const baseHeight = height + pad * 2
  const detail = Math.max(1, Math.min(4, Math.sqrt(maxArea / (baseWidth * baseHeight))))
  canvas.width = Math.ceil(baseWidth * detail)
  canvas.height = Math.ceil(baseHeight * detail)

  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.direction = options.direction ?? 'ltr'

  let y = pad * detail
  lines.forEach((line) => {
    const size = line.size * detail
    ctx.font = fontOf({ ...line, size }, family)
    ctx.fillText(line.text, canvas.width / 2, y + (size * 1.02) / 2)
    y += size * 1.02 + gap * detail
  })

  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
  const alpha = (x: number, y2: number) => data[(y2 * canvas.width + x) * 4 + 3]

  let lit = 0
  for (let i = 3; i < data.length; i += 4) if (data[i] > 140) lit++
  if (lit === 0) return null

  // The budget is the count, not a wish: the grid is walked, then the result is
  // thinned to exactly the budget. Without that a face with thick strokes
  // silently costs more than a thin one, and the page's work depends on which
  // language is loaded.
  const rand = random(options.seed ?? 20270101)
  const collect = (step: number) => {
    const found: number[] = []
    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity
    for (let py = 0; py < canvas.height; py += step) {
      for (let px = 0; px < canvas.width; px += step) {
        // A cell counts when its centre or any of its corners is inked, so thin
        // strokes in a calligraphic face are not dropped by the grid.
        const inked =
          alpha(px, py) > 140 ||
          alpha(Math.min(canvas.width - 1, px + step - 1), py) > 140 ||
          alpha(px, Math.min(canvas.height - 1, py + step - 1)) > 140 ||
          alpha(Math.min(canvas.width - 1, px + step - 1), Math.min(canvas.height - 1, py + step - 1)) > 140
        if (!inked) continue
        const jx = (rand() - 0.5) * step * 0.9
        const jy = (rand() - 0.5) * step * 0.9
        const x = px + step / 2 + jx
        const y = py + step / 2 + jy
        found.push(x, y)
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
    return { found, minX, maxX, minY, maxY }
  }

  let step = Math.max(1, Math.round(Math.sqrt(lit / budget)))
  let pass = collect(step)
  for (let tries = 0; tries < 3 && pass.found.length / 2 < budget * 0.92 && step > 1; tries++) {
    step -= 1
    pass = collect(step)
  }
  if (pass.found.length === 0) return null

  let pairs = pass.found
  const produced = pairs.length / 2
  if (produced > budget) {
    // Thin evenly rather than taking a prefix, which would cut a whole region.
    const keep = new Uint8Array(produced)
    let taken = 0
    while (taken < budget) {
      const i = Math.floor(rand() * produced)
      if (!keep[i]) {
        keep[i] = 1
        taken++
      }
    }
    const thinned: number[] = []
    for (let i = 0; i < produced; i++) {
      if (keep[i]) thinned.push(pairs[i * 2], pairs[i * 2 + 1])
    }
    pairs = thinned
  }

  const { minX, maxX, minY, maxY } = pass

  // Normalise on the ink's own box: measureText and the drawn glyphs disagree by
  // a few percent (side bearings, and much more in Aref Ruqaa), and that error is
  // what pushed the block off centre and clipped it on a narrow phone.
  const cx = (minX + maxX) / 2
  const cy = (minY + maxY) / 2
  const span = Math.max(1, maxY - minY)
  const count = pairs.length / 2
  const positions = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (pairs[i * 2] - cx) / span
    positions[i * 3 + 1] = (cy - pairs[i * 2 + 1]) / span
    positions[i * 3 + 2] = (rand() - 0.5) * 0.02
  }

  return { positions, count, aspect: (maxX - minX) / span }
}
