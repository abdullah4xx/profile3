import * as THREE from 'three'

/**
 * The landscape. One height field, built once, deterministic: the same shape on
 * every load and on every device.
 *
 * It is composed rather than sampled. A wide basin runs the length of the
 * ground, the range rises with distance from its centre, and six named peaks sit
 * on the rim, placed by hand. The camera travels down the basin, so every peak
 * is seen in profile against the range behind it. Noise only roughens what the
 * composition already decided.
 */

export const EXTENT = { minX: -480, maxX: 480, minZ: -640, maxZ: 200, segX: 120, segZ: 120 }

/* ------------------------------------------------------------------ noise */

function hash2(ix: number, iz: number) {
  let h = Math.imul(ix, 374761393) + Math.imul(iz, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295
}

function noise(x: number, z: number) {
  const ix = Math.floor(x)
  const iz = Math.floor(z)
  const fx = x - ix
  const fz = z - iz
  const u = fx * fx * (3 - 2 * fx)
  const v = fz * fz * (3 - 2 * fz)
  const a = hash2(ix, iz)
  const b = hash2(ix + 1, iz)
  const c = hash2(ix, iz + 1)
  const d = hash2(ix + 1, iz + 1)
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v
}

function fbm(x: number, z: number, octaves = 4) {
  let sum = 0
  let amp = 0.5
  let freq = 1
  let norm = 0
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise(x * freq, z * freq)
    norm += amp
    amp *= 0.5
    freq *= 2.03
  }
  return sum / norm
}

/** Ridges, not hills: the noise folded around its midpoint. */
function ridged(x: number, z: number, octaves = 4) {
  let sum = 0
  let amp = 0.5
  let freq = 1
  let norm = 0
  for (let i = 0; i < octaves; i++) {
    const n = 1 - Math.abs(noise(x * freq, z * freq) * 2 - 1)
    sum += amp * n * n
    norm += amp
    amp *= 0.5
    freq *= 2.07
  }
  return sum / norm
}

function sstep(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/* -------------------------------------------------------------- the shape */

/** Where the camera runs, as depth changes: a slow weave down the basin. */
function trail(z: number) {
  return 72 * Math.sin(z * 0.0052) + 20 * Math.sin(z * 0.0142 + 1.1)
}

export type PeakDef = {
  projectId: string
  x: number
  z: number
  amp: number
  spread: number
}

/** Six shipped projects, each a peak on the rim. Order is the walk through the year. */
export const PEAK_DEFS: PeakDef[] = [
  { projectId: 'Audix', x: -168, z: -80, amp: 116, spread: 84 },
  { projectId: 'GlassTodo', x: 158, z: -190, amp: 134, spread: 78 },
  { projectId: 'futurity', x: -186, z: -300, amp: 108, spread: 92 },
  { projectId: 'chalk', x: 166, z: -400, amp: 140, spread: 76 },
  { projectId: 'computer-use-mcp', x: -178, z: -495, amp: 114, spread: 88 },
  { projectId: 'widget-lab', x: 162, z: -580, amp: 132, spread: 80 },
]

/** Height of the ground at a point. Peaks are added after the range. */
export function height(x: number, z: number) {
  // Rolling ground everywhere, so the basin floor is ground and not a runway.
  const base = 7 + 24 * fbm(x * 0.006 + 3, z * 0.006) + 8 * fbm(x * 0.018, z * 0.018)

  // The range: it starts beyond the basin and climbs with distance from it.
  const beyond = Math.abs(x) - 120
  const range = sstep(0, 300, beyond) * (16 + 44 * ridged(x * 0.0032 + 11, z * 0.0032))

  let h = base + range

  // Six named peaks, each with its own sharpness and height.
  for (const p of PEAK_DEFS) {
    const dx = x - p.x
    const dz = z - p.z
    const fall = Math.exp(-(dx * dx + dz * dz) / (p.spread * p.spread))
    h += p.amp * fall * (0.8 + 0.4 * ridged(x * 0.011 + 3, z * 0.011))
  }

  // Grain: fine detail, strongest near the camera.
  h += 5 * fbm(x * 0.03, z * 0.03) * sstep(240, -60, z)

  return Math.max(h, 0)
}

export type Peak = { projectId: string; x: number; z: number; apex: number; t: number }

/* --------------------------------------------------------------- geometry */

const C_LOW = new THREE.Color('#16171b')
const C_MID = new THREE.Color('#4b4b4d')
const C_HIGH = new THREE.Color('#cbc6bb')
const C_TIP = new THREE.Color('#f4f0e8')

/** Ground colour by height: dark floor, pale summits. */
function groundColor(y: number, out: THREE.Color) {
  const t = Math.min(1, y / 140)
  out.copy(C_LOW)
  if (t > 0.06) out.lerp(C_MID, sstep(0.06, 0.34, t))
  if (t > 0.3) out.lerp(C_HIGH, sstep(0.3, 0.7, t))
  if (t > 0.68) out.lerp(C_TIP, sstep(0.68, 1, t))
  return out
}

/* The light, baked. Same sun, same sky, same fill as the scene used to shade
 * per pixel, evaluated once per face at build time. Nothing here moves while
 * the page runs, so the fragment stage only has to read a colour: no lights,
 * no per-pixel normals, no derivatives for the flat facets. */
const SUN_L = new THREE.Vector3(-0.6, 0.56, 0.56).normalize()
const FILL_L = new THREE.Vector3(200, 60, 160).normalize()
const SUN_C = new THREE.Color('#f7ece0').multiplyScalar(1.75)
const FILL_C = new THREE.Color('#7b8aa6').multiplyScalar(0.45)
const SKY_C = new THREE.Color('#5b6577').multiplyScalar(1.6)
const GROUND_C = new THREE.Color('#1c1d22').multiplyScalar(1.6)
const INV_PI = 1 / Math.PI

/** Irradiance for one face normal, in linear light, ready to multiply albedo. */
function bakedLight(nx: number, ny: number, nz: number, out: THREE.Color) {
  const up = 0.5 * ny + 0.5
  const sun = Math.max(0, nx * SUN_L.x + ny * SUN_L.y + nz * SUN_L.z)
  const fill = Math.max(0, nx * FILL_L.x + ny * FILL_L.y + nz * FILL_L.z)
  out.setRGB(
    (GROUND_C.r + (SKY_C.r - GROUND_C.r) * up + SUN_C.r * sun + FILL_C.r * fill) * INV_PI,
    (GROUND_C.g + (SKY_C.g - GROUND_C.g) * up + SUN_C.g * sun + FILL_C.g * fill) * INV_PI,
    (GROUND_C.b + (SKY_C.b - GROUND_C.b) * up + SUN_C.b * sun + FILL_C.b * fill) * INV_PI,
  )
  return out
}

export function buildTerrain() {
  const { minX, maxX, minZ, maxZ, segX, segZ } = EXTENT
  const grid = new THREE.PlaneGeometry(maxX - minX, maxZ - minZ, segX, segZ)
  grid.rotateX(-Math.PI / 2)
  grid.translate((minX + maxX) / 2, 0, (minZ + maxZ) / 2)

  const gp = grid.attributes.position as THREE.BufferAttribute
  let top = 1
  for (let i = 0; i < gp.count; i++) {
    const y = height(gp.getX(i), gp.getZ(i))
    gp.setY(i, y)
    if (y > top) top = y
  }

  // Unwelded: every triangle owns its corners, so one face gets one normal and
  // one light value, and the facets stay crisp without a shader doing it.
  const geo = grid.toNonIndexed()
  grid.dispose()

  const pos = geo.attributes.position as THREE.BufferAttribute
  const colors = new Float32Array(pos.count * 3)
  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  const c = new THREE.Vector3()
  const ab = new THREE.Vector3()
  const ac = new THREE.Vector3()
  const n = new THREE.Vector3()
  const albedo = new THREE.Color()
  const light = new THREE.Color()

  for (let i = 0; i < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i)
    b.fromBufferAttribute(pos, i + 1)
    c.fromBufferAttribute(pos, i + 2)
    ab.subVectors(b, a)
    ac.subVectors(c, a)
    n.crossVectors(ab, ac).normalize()
    bakedLight(n.x, n.y, n.z, light)
    for (let k = 0; k < 3; k++) {
      const j = i + k
      groundColor(pos.getY(j), albedo)
      colors[j * 3] = albedo.r * light.r
      colors[j * 3 + 1] = albedo.g * light.g
      colors[j * 3 + 2] = albedo.b * light.b
    }
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geo.computeBoundingSphere()
  return { geometry: geo, top }
}

/* ----------------------------------------------------------------- camera */

/** The glide: down the basin, a fixed height above the floor. */
export function buildPath() {
  const pts: THREE.Vector3[] = []
  for (let z = 150; z >= -600; z -= 16) {
    const x = trail(z)
    const y = Math.max(height(x, z), 0) + 44 + 5 * Math.sin(z * 0.013)
    pts.push(new THREE.Vector3(x, y, z))
  }
  return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5)
}

/** Peaks with their apex height and where along the glide they sit. */
export function placePeaks(curve: THREE.CatmullRomCurve3): Peak[] {
  const samples = 400
  return PEAK_DEFS.map((p) => {
    const apex = height(p.x, p.z)
    let best = 0
    let bestD = Infinity
    for (let i = 0; i <= samples; i++) {
      const t = i / samples
      const q = curve.getPointAt(t)
      const d = (q.x - p.x) * (q.x - p.x) + (q.z - p.z) * (q.z - p.z)
      if (d < bestD) {
        bestD = d
        best = t
      }
    }
    return { projectId: p.projectId, x: p.x, z: p.z, apex, t: best }
  })
}

/** Built once, shared by the scene and the page's index. */
export const path = buildPath()
export const peaks = placePeaks(path)
