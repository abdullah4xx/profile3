/**
 * The cloud itself.
 *
 * Every point is one vertex; nothing moves in JavaScript. Two attributes carry
 * the story — where the point starts (position) and where it belongs (aTarget) —
 * and the vertex shader does the scatter, the swirl, the arrival, the pointer
 * push and the clearing. One draw call for the whole field.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { sampleText, type Cloud, type Line } from './sample'

const VERT = /* glsl */ `
uniform float uTime;
uniform float uForm;
uniform float uClear;
uniform float uStrength;
uniform float uRadius;
uniform float uProject;   // pixels per world unit at z = 0, for point size
uniform float uSize;      // dot diameter in world units
uniform vec3 uPointer;

attribute vec3 aTarget;
attribute float aSeed;
attribute float aSize;

varying float vAlpha;
varying float vSeed;

float smoother(float t) {
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

void main() {
  // Each point leaves on its own beat, so the arrival reads as a cascade
  // rather than a single switch.
  float delay = aSeed * 0.42;
  float f = clamp((uForm - delay) / 0.58, 0.0, 1.0);
  f = smoother(f);

  // The scatter turns as it converges: a slow vortex that unwinds into the name.
  float angle = (1.0 - f) * (1.0 - f) * (aSeed - 0.5) * 1.7;
  float ca = cos(angle);
  float sa = sin(angle);
  vec3 from = vec3(
    position.x * ca - position.y * sa,
    position.x * sa + position.y * ca,
    position.z
  );

  vec3 pos = mix(from, aTarget, f);

  // A shallow arc in depth on the way in: the arrival has a beat.
  pos.z += sin(f * 3.14159265) * 0.14 * (0.35 + aSeed);

  // Idle drift: dust while scattered, a breath once formed.
  float amp = mix(0.09, 0.005, f);
  pos.x += sin(uTime * 0.55 + aSeed * 21.0) * amp;
  pos.y += cos(uTime * 0.47 + aSeed * 34.0) * amp;
  pos.z += sin(uTime * 0.39 + aSeed * 13.0) * amp * 1.8;

  // Pointer: pushed away in the plane, lifted a little in depth. Points that
  // are late to react (high aSeed) return early, which gives the reform its
  // weight — the field comes back in layers, not all at once.
  vec2 away = pos.xy - uPointer.xy;
  float d = length(away);
  float falloff = 1.0 - smoothstep(0.0, uRadius, d);
  float react = clamp((uStrength - aSeed * 0.45) / 0.55, 0.0, 1.0);
  float push = falloff * react;
  vec2 dir = d > 0.0001 ? away / d : vec2(1.0, 0.0);
  pos.xy += dir * push * 0.45;
  pos.z += push * (0.14 + aSeed * 0.22);

  // Clearing: the dust lifts and spreads, and the work behind it shows through.
  float c = uClear;
  vec2 outward = normalize(from.xy + vec2(0.001, 0.002));
  pos.xy += outward * c * c * (0.45 + aSeed * 1.5);
  pos.y += c * c * (0.35 + aSeed * 0.85);   // the dust leaves upward, off the top
  pos.z += c * c * (0.4 + aSeed * 1.1);

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uProject * uSize * aSize * (1.0 - 0.18 * c) / max(0.05, -mv.z);

  vAlpha = mix(0.34, 1.0, f) * (1.0 - smoothstep(0.05, 0.85, c));
  vSeed = aSeed;
}
`

const FRAG = /* glsl */ `
uniform vec3 uInk;
uniform vec3 uAccent;

varying float vAlpha;
varying float vSeed;

void main() {
  vec2 q = gl_PointCoord - 0.5;
  float r = length(q);
  if (r > 0.5) discard;
  float edge = smoothstep(0.5, 0.12, r);
  vec3 col = mix(uInk, uAccent, step(0.972, vSeed));
  gl_FragColor = vec4(col, vAlpha * edge);
  #include <colorspace_fragment>
}
`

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

export type PointCloudProps = {
  lines: Line[]
  family: string
  direction: 'ltr' | 'rtl'
  budget: number
  /** 0 at the top of the page, 1 at the end of the scroll track. */
  progress: { current: number }
  reduced: boolean
  /** Share of the viewport the name may take: width, height. */
  fill?: { w: number; h: number }
  /** Told how many points the text actually produced, for the label. */
  onCount?: (count: number) => void
}

export default function PointCloud({ lines, family, direction, budget, progress, reduced, onCount, fill = { w: 0.84, h: 0.32 } }: PointCloudProps) {
  const [cloud, setCloud] = useState<Cloud | null>(null)
  const points = useRef<THREE.Points | null>(null)
  const form = useRef(0)
  const strength = useRef(0)
  const radius = useRef(0.5)
  const pointer = useRef({ x: 0, y: 0, inside: false, last: -1e9 })
  const world = useRef(new THREE.Vector3(0, 0, 0))
  const previous = useRef(new THREE.Vector3(0, 0, 0))
  const { camera, size, invalidate, gl } = useThree()

  useEffect(() => {
    let alive = true
    setCloud(null)
    sampleText(lines, family, { budget, direction }).then((next) => {
      if (!alive) return
      setCloud(next)
      if (next) onCount?.(next.count)
    })
    return () => {
      alive = false
    }
  }, [lines, family, direction, budget, onCount])

  const geometry = useMemo(() => {
    if (!cloud) return null
    const n = cloud.count
    const scatter = new Float32Array(n * 3)
    const seed = new Float32Array(n)
    const scale = new Float32Array(n)
    const rand = random(0x5eed)
    for (let i = 0; i < n; i++) {
      // A shell with depth: never a flat square, never a perfect sphere.
      const theta = rand() * Math.PI * 2
      const phi = Math.acos(2 * rand() - 1)
      const r = 1.15 + Math.pow(rand(), 0.7) * 2.9
      scatter[i * 3] = Math.sin(phi) * Math.cos(theta) * r
      scatter[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * r * 0.9
      scatter[i * 3 + 2] = Math.cos(phi) * r * 1.5
      seed[i] = rand()
      scale[i] = 0.55 + rand() * 0.9
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(scatter, 3))
    g.setAttribute('aTarget', new THREE.BufferAttribute(cloud.positions, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    g.setAttribute('aSize', new THREE.BufferAttribute(scale, 1))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 8)
    return g
  }, [cloud])

  const material = useMemo(() => {
    const ink = new THREE.Color('#f2eee7')
    const accent = new THREE.Color('#ff4a1c')
    ink.convertSRGBToLinear()
    accent.convertSRGBToLinear()
    return new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uForm: { value: reduced ? 1 : 0 },
        uClear: { value: 0 },
        uStrength: { value: 0 },
        uRadius: { value: 0.5 },
        uProject: { value: 1000 },
        uSize: { value: 0.0084 },
        uPointer: { value: new THREE.Vector3(0, 0, 0) },
        uInk: { value: ink },
        uAccent: { value: accent },
      },
    })
  }, [reduced])

  useEffect(() => {
    if (reduced) form.current = 1
  }, [reduced])

  useEffect(() => () => geometry?.dispose(), [geometry])
  useEffect(() => () => material.dispose(), [material])

  // A cloud that arrives after the first frame still needs one.
  useEffect(() => {
    invalidate()
  }, [cloud, invalidate])

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = -(event.clientY / window.innerHeight) * 2 + 1
      pointer.current.inside = true
      pointer.current.last = performance.now()
    }
    const onLeave = () => {
      pointer.current.inside = false
    }
    const onScroll = () => invalidate()
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onMove, { passive: true })
    window.addEventListener('pointerleave', onLeave)
    window.addEventListener('blur', onLeave)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onMove)
      window.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('blur', onLeave)
      window.removeEventListener('scroll', onScroll)
    }
  }, [invalidate])

  useFrame((_, delta) => {
    const u = material.uniforms
    const dt = Math.min(delta, 0.05)
    u.uTime.value += dt

    if (!reduced && form.current < 1) form.current = Math.min(1, form.current + dt / 2.4)
    u.uForm.value = form.current

    const p = Math.max(0, Math.min(1, progress.current))
    const c = Math.max(0, Math.min(1, (p - 0.04) / 0.58))
    u.uClear.value = c * c * (3 - 2 * c)

    // Pointer -> the plane the name lives on.
    const ndc = new THREE.Vector3(pointer.current.x, pointer.current.y, 0.5)
    ndc.unproject(camera)
    ndc.sub(camera.position).normalize()
    const travel = -camera.position.z / (ndc.z || -1)
    world.current.copy(camera.position).addScaledVector(ndc, travel)

    const speed = world.current.distanceTo(previous.current) / Math.max(0.008, dt)
    previous.current.copy(world.current)

    const live = pointer.current.inside && performance.now() - pointer.current.last < 2600
    const target = live ? 1 : 0
    const rate = target > strength.current ? 14 : 2.6
    strength.current += (target - strength.current) * Math.min(1, dt * rate)

    u.uPointer.value.copy(world.current)
    u.uStrength.value = strength.current
    radius.current += (0.46 + Math.min(0.42, speed * 0.22) - radius.current) * Math.min(1, dt * 6)
    u.uRadius.value = radius.current

    // Fit the name to the viewport: width first on a phone, height first on a
    // wide screen, and never a hand-tuned constant.
    const vh = 2 * Math.tan((camera as THREE.PerspectiveCamera).fov * Math.PI / 360) * camera.position.z
    const vw = vh * (camera as THREE.PerspectiveCamera).aspect
    const fit = Math.min((vh * fill.h) / 1, (vw * fill.w) / (cloud?.aspect ?? 1))
    if (points.current) points.current.scale.setScalar(fit)

    u.uProject.value = (size.height * gl.getPixelRatio()) / (2 * Math.tan((camera as THREE.PerspectiveCamera).fov * Math.PI / 360))
  })

  if (!geometry || !material) return null

  return <points ref={points} geometry={geometry} material={material} frustumCulled={false} />
}
