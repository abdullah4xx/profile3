/**
 * Six objects, one vertex layout.
 *
 * Every form is a map from a unit direction to a point on the surface, so all
 * six share the icosphere's vertex order and can be interpolated vertex for
 * vertex in the shader. Nothing here is noise: each form is a solid with a
 * silhouette of its own — a block, a disc, a tablet, a capsule, a cut crystal,
 * a fluted column.
 */
import * as THREE from 'three'

export type FormId = 'block' | 'disc' | 'tablet' | 'capsule' | 'crystal' | 'column'

export const FORMS: FormId[] = ['block', 'disc', 'tablet', 'capsule', 'crystal', 'column']

/** Flat forms get per-face normals, so they read as cut stone and not as clay. */
const FLAT: Record<FormId, boolean> = {
  block: false,
  disc: false,
  tablet: false,
  capsule: false,
  crystal: true,
  column: false,
}

type Plane = { nx: number; ny: number; nz: number; h: number }

/* -------------------------------------------------------------- the shapes */

const CRYSTAL: Plane[] = (() => {
  const out: Plane[] = []
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6
    const nx = Math.cos(a)
    const nz = Math.sin(a)
    out.push({ nx, ny: 0, nz, h: 0.4 })
    const crown = new THREE.Vector3(nx * 0.55, 1, nz * 0.55).normalize()
    out.push({ nx: crown.x, ny: crown.y, nz: crown.z, h: 0.95 })
  }
  // the stone is cut flat underneath, so it stands on the plinth on a face
  out.push({ nx: 0, ny: -1, nz: 0, h: 0.52 })
  return out
})()

/** The nearest plane along the ray, so the result is the convex solid itself. */
function cut(planes: Plane[], d: THREE.Vector3, out: THREE.Vector3) {
  let t = Infinity
  for (let i = 0; i < planes.length; i++) {
    const p = planes[i]
    const k = p.nx * d.x + p.ny * d.y + p.nz * d.z
    if (k > 1e-4) {
      const hit = p.h / k
      if (hit < t) t = hit
    }
  }
  out.copy(d).multiplyScalar(Number.isFinite(t) ? t : 0.5)
}

/** Superquadric: an exponent under 1 squares the section off, over 1 pinches it. */
function quad(
  d: THREE.Vector3,
  out: THREE.Vector3,
  s: [number, number, number],
  k: [number, number, number],
) {
  const sx = Math.sign(d.x) * Math.pow(Math.abs(d.x), k[0])
  const sy = Math.sign(d.y) * Math.pow(Math.abs(d.y), k[1])
  const sz = Math.sign(d.z) * Math.pow(Math.abs(d.z), k[2])
  out.set(s[0] * sx, s[1] * sy, s[2] * sz)
}

const COLUMN_S: [number, number, number] = [0.33, 0.85, 0.33]
const COLUMN_K: [number, number, number] = [0.6, 0.22, 0.6]

function column(d: THREE.Vector3, out: THREE.Vector3) {
  quad(d, out, COLUMN_S, COLUMN_K)
  const theta = Math.atan2(out.z, out.x)
  // eight flutes, cut by hand, then the whole shaft twisted as it rises
  const flute = 1 + 0.1 * Math.cos(8 * theta)
  let x = out.x * flute
  let z = out.z * flute
  const tw = out.y * 1.25
  const c = Math.cos(tw)
  const s = Math.sin(tw)
  const rx = x * c - z * s
  const rz = x * s + z * c
  out.set(rx, out.y, rz)
}

type Shape = (d: THREE.Vector3, out: THREE.Vector3) => void

/** A record standing on its rim: the one form that keeps its height as a disc. */
const discShape: Shape = (d, out) => {
  quad(d, out, [0.6, 0.15, 0.6], [0.42, 0.62, 0.42])
  const x = out.x
  out.x = -out.y
  out.y = x
}

const SHAPES: Record<FormId, Shape> = {
  block: (d, out) => quad(d, out, [0.78, 0.62, 0.56], [0.28, 0.3, 0.32]),
  disc: discShape,
  tablet: (d, out) => quad(d, out, [0.55, 0.82, 0.12], [0.4, 0.34, 0.5]),
  capsule: (d, out) => quad(d, out, [0.42, 0.8, 0.42], [0.82, 0.56, 0.82]),
  crystal: (d, out) => cut(CRYSTAL, d, out),
  column,
}

/* ------------------------------------------------------------- the builder */

const DETAIL = 4

let DIRS: Float32Array | null = null
let WAVE: Float32Array | null = null
let COUNT = 0

function base() {
  if (DIRS) return
  const ico = new THREE.IcosahedronGeometry(1, DETAIL)
  const pos = ico.attributes.position.array as Float32Array
  DIRS = new Float32Array(pos)
  ico.dispose()
  COUNT = DIRS.length / 3
  WAVE = new Float32Array(COUNT)
  for (let i = 0; i < COUNT; i++) {
    // bottom leads the change: the stone is pulled up, not snapped at once
    WAVE[i] = (DIRS[i * 3 + 1] + 1) / 2
  }
}

export function vertexCount() {
  base()
  return COUNT
}

export function directions() {
  base()
  return DIRS as Float32Array
}

export function wave() {
  base()
  return WAVE as Float32Array
}

export type Form = { pos: Float32Array; nrm: Float32Array }

const CACHE = new Map<FormId, Form>()

const UP_Y = new THREE.Vector3(0, 1, 0)
const UP_Z = new THREE.Vector3(0, 0, 1)

export function getForm(id: FormId): Form {
  const hit = CACHE.get(id)
  if (hit) return hit

  base()
  const dirs = DIRS as Float32Array
  const shape = SHAPES[id]
  const pos = new Float32Array(COUNT * 3)
  const nrm = new Float32Array(COUNT * 3)

  const d = new THREE.Vector3()
  const p0 = new THREE.Vector3()
  const p1 = new THREE.Vector3()
  const p2 = new THREE.Vector3()
  const t1 = new THREE.Vector3()
  const t2 = new THREE.Vector3()
  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  const probe = new THREE.Vector3()
  const EPS = 0.002

  let minY = Infinity

  for (let i = 0; i < COUNT; i++) {
    d.set(dirs[i * 3], dirs[i * 3 + 1], dirs[i * 3 + 2])
    shape(d, p0)
    pos[i * 3] = p0.x
    pos[i * 3 + 1] = p0.y
    pos[i * 3 + 2] = p0.z
    if (p0.y < minY) minY = p0.y

    // the two tangents of the sphere at this point: the surface normal is the
    // cross product of the shape's response to each of them
    t1.crossVectors(Math.abs(d.y) > 0.985 ? UP_Z : UP_Y, d).normalize()
    t2.crossVectors(d, t1)
    shape(probe.copy(d).addScaledVector(t1, EPS).normalize(), p1)
    shape(probe.copy(d).addScaledVector(t2, EPS).normalize(), p2)
    a.copy(p1).sub(p0)
    b.copy(p2).sub(p0)
    a.cross(b)
    if (a.lengthSq() < 1e-16) a.copy(d)
    a.normalize()
    nrm[i * 3] = a.x
    nrm[i * 3 + 1] = a.y
    nrm[i * 3 + 2] = a.z
  }

  // every object stands on the plinth, so the lowest point of each sits at 0
  for (let i = 0; i < COUNT; i++) pos[i * 3 + 1] -= minY

  if (FLAT[id]) {
    for (let i = 0; i < COUNT; i += 3) {
      const o = i * 3
      a.set(pos[o + 3] - pos[o], pos[o + 4] - pos[o + 1], pos[o + 5] - pos[o + 2])
      b.set(pos[o + 6] - pos[o], pos[o + 7] - pos[o + 1], pos[o + 8] - pos[o + 2])
      a.cross(b).normalize()
      for (let v = 0; v < 3; v++) {
        nrm[o + v * 3] = a.x
        nrm[o + v * 3 + 1] = a.y
        nrm[o + v * 3 + 2] = a.z
      }
    }
  }

  const form: Form = { pos, nrm }
  CACHE.set(id, form)
  return form
}

/** Warm the cache once the first frame is on screen, so no morph ever waits. */
export function preload(onDone?: () => void) {
  const ids = FORMS.slice(1)
  const step = () => {
    const id = ids.shift()
    if (!id) {
      onDone?.()
      return
    }
    getForm(id)
    setTimeout(step, 40)
  }
  setTimeout(step, 60)
}
