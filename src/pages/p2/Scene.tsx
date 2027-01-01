/**
 * The object theatre: one sculpture, one plinth, one light.
 *
 * The mesh carries two positions and two normals per vertex and blends between
 * them in the vertex shader, so a change of form costs nothing on the CPU. The
 * blend is staggered by height: the foot of the stone moves first and the top
 * arrives last, which is what makes the change read as the material being
 * pulled into a new shape rather than a cross-fade.
 */
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { FORMS, directions, getForm, preload, vertexCount, wave } from './forms'

const MORPH_TIME = 1.15
const WAVE_SPREAD = 0.3

const ease = (w: number) => w * w * (3 - 2 * w)

const VERT = /* glsl */ `
attribute vec3 aPosA;
attribute vec3 aPosB;
attribute vec3 aNrmA;
attribute vec3 aNrmB;
attribute float aWave;
uniform float uMorph;

float morphE() {
  float w = clamp((uMorph - aWave * ${WAVE_SPREAD.toFixed(3)}) / ${(1 - WAVE_SPREAD).toFixed(3)}, 0.0, 1.0);
  return w * w * (3.0 - 2.0 * w);
}
`

function useMorphMaterial() {
  return useMemo(() => {
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#d6cfc0'),
      roughness: 0.78,
      metalness: 0,
      clearcoat: 0.1,
      clearcoatRoughness: 0.7,
      flatShading: false,
    })
    const uniforms = { uMorph: { value: 1 } }
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uMorph = uniforms.uMorph
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\n' + VERT)
        .replace(
          '#include <beginnormal_vertex>',
          'vec3 objectNormal = normalize( mix( aNrmA, aNrmB, morphE() ) );',
        )
        .replace(
          '#include <begin_vertex>',
          'vec3 transformed = mix( aPosA, aPosB, morphE() );',
        )
    }
    mat.customProgramCacheKey = () => 'p2-morph'
    return { mat, uniforms }
  }, [])
}

type Buffers = {
  geo: THREE.BufferGeometry
  posA: THREE.BufferAttribute
  posB: THREE.BufferAttribute
  nrmA: THREE.BufferAttribute
  nrmB: THREE.BufferAttribute
  count: number
  wave: Float32Array
}

function useBuffers(): Buffers {
  return useMemo(() => {
    const count = vertexCount()
    const dirs = directions()
    const w = wave()

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(dirs), 3))
    geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(dirs), 3))
    geo.setAttribute('aWave', new THREE.BufferAttribute(w, 1))

    const make = () =>
      new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage)
    const posA = make()
    const posB = make()
    const nrmA = make()
    const nrmB = make()
    geo.setAttribute('aPosA', posA)
    geo.setAttribute('aPosB', posB)
    geo.setAttribute('aNrmA', nrmA)
    geo.setAttribute('aNrmB', nrmB)

    const first = getForm(FORMS[0])
    ;(posA.array as Float32Array).set(first.pos)
    ;(posB.array as Float32Array).set(first.pos)
    ;(nrmA.array as Float32Array).set(first.nrm)
    ;(nrmB.array as Float32Array).set(first.nrm)
    posA.needsUpdate = true
    posB.needsUpdate = true
    nrmA.needsUpdate = true
    nrmB.needsUpdate = true

    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 4)

    return { geo, posA, posB, nrmA, nrmB, count, wave: w }
  }, [])
}

function Sculpture({ form }: { form: number }) {
  const { gl, invalidate } = useThree()
  const { mat, uniforms } = useMorphMaterial()
  const buf = useBuffers()
  const mesh = useRef<THREE.Mesh>(null)
  const pivot = useRef<THREE.Group>(null)
  const state = useRef({ u: 1, to: 0, reduced: false })
  const drag = useRef({ rot: 0, vel: 0, active: false, px: 0, last: 0, aim: 0, aimY: 0 })

  // reduced motion: one still frame per form instead of a running loop
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    state.current.reduced = mq.matches
    const on = () => {
      state.current.reduced = mq.matches
    }
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  useEffect(() => {
    preload(() => invalidate())
  }, [invalidate])

  // a new form: freeze whatever is on screen into A, then blend A -> B
  useEffect(() => {
    const s = state.current
    const next = getForm(FORMS[form] ?? FORMS[0])
    if (form === s.to) return

    const a = buf.posA.array as Float32Array
    const b = buf.posB.array as Float32Array
    const na = buf.nrmA.array as Float32Array
    const nb = buf.nrmB.array as Float32Array

    if (s.u < 1) {
      // interrupted mid-morph: bake the visible blend so nothing jumps
      for (let i = 0; i < buf.count; i++) {
        const e = ease(
          Math.min(1, Math.max(0, (s.u - buf.wave[i] * WAVE_SPREAD) / (1 - WAVE_SPREAD))),
        )
        const o = i * 3
        a[o] = a[o] + (b[o] - a[o]) * e
        a[o + 1] = a[o + 1] + (b[o + 1] - a[o + 1]) * e
        a[o + 2] = a[o + 2] + (b[o + 2] - a[o + 2]) * e
        na[o] = na[o] + (nb[o] - na[o]) * e
        na[o + 1] = na[o + 1] + (nb[o + 1] - na[o + 1]) * e
        na[o + 2] = na[o + 2] + (nb[o + 2] - na[o + 2]) * e
      }
    } else {
      a.set(b)
      na.set(nb)
    }
    b.set(next.pos)
    nb.set(next.nrm)
    buf.posA.needsUpdate = true
    buf.nrmA.needsUpdate = true
    buf.posB.needsUpdate = true
    buf.nrmB.needsUpdate = true

    s.to = form
    s.u = s.reduced ? 1 : 0
    uniforms.uMorph.value = s.u
    invalidate()
  }, [form, buf, uniforms, invalidate])

  // pointer and touch: horizontal drag turns the piece, a flick keeps it going
  useEffect(() => {
    const el = gl.domElement
    const d = drag.current
    const down = (e: PointerEvent) => {
      d.active = true
      d.px = e.clientX
      d.last = 0
      d.vel = 0
      el.setPointerCapture(e.pointerId)
      el.style.cursor = 'grabbing'
    }
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      d.aim = ((e.clientX - r.left) / r.width) * 2 - 1
      d.aimY = ((e.clientY - r.top) / r.height) * 2 - 1
      if (!d.active) return
      const dx = e.clientX - d.px
      d.px = e.clientX
      d.last = dx
      d.rot += dx * 0.0075
    }
    const up = (e: PointerEvent) => {
      if (!d.active) return
      d.active = false
      d.vel = THREE.MathUtils.clamp(d.last * 0.05, -2.2, 2.2)
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)
      el.style.cursor = 'grab'
    }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
  }, [gl])

  useFrame((_, delta) => {
    const s = state.current
    const dt = Math.min(delta, 0.05)

    if (s.u < 1) {
      s.u = Math.min(1, s.u + dt / MORPH_TIME)
      uniforms.uMorph.value = s.u
    }

    const d = drag.current
    if (!d.active) {
      d.rot += d.vel * dt
      d.vel *= Math.pow(0.05, dt)
      if (Math.abs(d.vel) < 0.001) d.vel = 0
    }

    const t = performance.now() / 1000
    if (pivot.current) {
      // a slow drift, never a spin: the piece turns in place and settles back
      pivot.current.rotation.y = d.rot + Math.sin(t * 0.19) * 0.15
      pivot.current.rotation.x = Math.sin(t * 0.13) * 0.012
    }
    if (mesh.current) {
      // the light answers the pointer, so the object reads as physical
      const k = 1 - Math.pow(0.001, dt)
      mesh.current.position.x += (d.aim * 0.03 - mesh.current.position.x) * k
    }
  })

  const shade = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const g = c.getContext('2d')
    if (g) {
      const grad = g.createRadialGradient(64, 64, 2, 64, 64, 62)
      grad.addColorStop(0, 'rgba(0,0,0,0.62)')
      grad.addColorStop(0.5, 'rgba(0,0,0,0.26)')
      grad.addColorStop(1, 'rgba(0,0,0,0)')
      g.fillStyle = grad
      g.fillRect(0, 0, 128, 128)
    }
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [])

  return (
    <group>
      <group ref={pivot} position={[0, 0, 0]}>
        <mesh ref={mesh} geometry={buf.geo} material={mat} frustumCulled={false} />
      </group>
      <mesh position={[0, -0.08, 0]}>
        <cylinderGeometry args={[0.6, 0.66, 0.16, 96, 1]} />
        <meshStandardMaterial color="#46464e" roughness={0.84} metalness={0.02} />
      </mesh>
      <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.82, 0.82]} />
        <meshBasicMaterial map={shade} transparent depthWrite={false} />
      </mesh>
    </group>
  )
}

function Lights() {
  const key = useRef<THREE.SpotLight>(null)
  const target = useMemo(() => {
    const o = new THREE.Object3D()
    o.position.set(0, 0.78, 0)
    return o
  }, [])

  useFrame((_, delta) => {
    if (!key.current) return
    const k = 1 - Math.pow(0.002, Math.min(delta, 0.05))
    key.current.position.x += (2.45 - key.current.position.x) * k
  })

  return (
    <>
      <ambientLight intensity={0.06} color="#8a857c" />
      <primitive object={target} />
      <spotLight
        ref={key}
        position={[2.45, 3.1, 1.5]}
        target={target}
        angle={0.5}
        penumbra={0.7}
        intensity={58}
        distance={13}
        decay={2}
        color="#fff6ea"
      />
      <spotLight
        position={[-1.7, 1.6, -2.2]}
        target={target}
        angle={1}
        penumbra={1}
        intensity={26}
        distance={12}
        decay={2}
        color="#ffe0c4"
      />
    </>
  )
}

function Fit() {
  const { camera, size, invalidate } = useThree()
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera
    const tan = Math.tan((cam.fov * Math.PI) / 360)
    const aspect = size.width / Math.max(1, size.height)
    const needV = 3.15
    const needH = 1.9
    const z = Math.max(needV / (2 * tan), needH / (2 * tan * aspect)) * 1.03
    cam.position.set(0.28, 1.62, z)
    cam.lookAt(0, 0.82, 0)
    cam.updateProjectionMatrix()
    invalidate()
  }, [camera, size.width, size.height, invalidate])
  return null
}

export default function Scene({ form }: { form: number }) {
  return (
    <>
      <Fit />
      <Lights />
      <Sculpture form={form} />
    </>
  )
}
