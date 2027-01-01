/**
 * Page 1 — the corridor. Scene half.
 *
 * The camera walks down a dark corridor and the five highlighted projects hang
 * as slabs in niches cut into the walls, each lit by its own edge.
 *
 *   progress  travel from 0 (the entrance) to 1 (the far end)
 *   active    index of the slab the page is talking about
 *
 * This file renders inside the shared Stage (src/three/Stage.tsx). It never
 * mounts a Canvas, so the pixel ratio cap, the off-screen stop and the reduced
 * motion still frame all come from there.
 *
 * Budget: thirteen draw calls, no textures, no shadows, no post. Every repeated
 * form is one InstancedMesh, everything is allocated once, and the only work per
 * frame is a camera pose and a handful of matrix and colour writes.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { BackSide, Color, InstancedMesh, MathUtils, Object3D, PointLight, Vector3 } from 'three'
import { projects } from '../../sections/work/projects'

/* ---------------------------------------------------------------- the room */

const HALF_W = 1.35 // wall, from the centre line
const FLOOR_Y = -1.45
const CEIL_Y = 1.75
const WALL_H = CEIL_Y - FLOOR_Y
const START_Z = 4.6 // camera at progress 0
const TRAVEL = 62 // how far the camera walks
const GAP = 13 // distance between two slabs
const EYE_Y = 0.02

const EDGE = new Color('#ff4a1c')
const EDGE_WARM = new Color('#ffd8b0')
const HOT = new Color('#fff1e2')

/* ------------------------------------------------------------- the slabs */

/** The five highlights, in the order the page talks about them. */
const SLABS = projects
  .filter((p) => p.featured)
  .slice(0, 5)
  .map((p, i) => {
    // Phone apps hang tall and narrow, everything else lies wider.
    const tall = p.kind === 'android'
    return {
      id: p.id,
      side: i % 2 === 0 ? -1 : 1,
      z: -i * GAP,
      y: 0.16 + (i % 2 === 0 ? 0 : -0.07),
      h: tall ? 1.34 : 1.0,
      w: tall ? 0.92 : 1.3,
      tint: EDGE.clone().lerp(EDGE_WARM, i * 0.11),
    }
  })

const COUNT = SLABS.length

/* ------------------------------------------------------------------ scene */

export default function Scene({ progress, active }: { progress: number; active: number }) {
  const { camera, invalidate } = useThree()
  const reduced = useReducedMotion()

  const panels = useRef<InstancedMesh>(null)
  const halos = useRef<InstancedMesh>(null)
  const cores = useRef<InstancedMesh>(null)
  const niches = useRef<InstancedMesh>(null)
  const cables = useRef<InstancedMesh>(null)
  const ribs = useRef<InstancedMesh>(null)
  const strips = useRef<InstancedMesh>(null)
  const bands = useRef<InstancedMesh>(null)
  const lamp = useRef<PointLight>(null)
  const slabLight = useRef<PointLight>(null)

  const s = useRef({
    travel: 0,
    raw: { x: 0, y: 0 },
    px: 0,
    py: 0,
    time: 0,
    heat: SLABS.map(() => 0),
  })

  const look = useMemo(() => new Vector3(), [])
  const dummy = useMemo(() => new Object3D(), [])
  const tint = useMemo(() => new Color(), [])

  /* Pointer steering. Window level, so it works while the copy sits on top of
     the canvas and for a finger drag as well as a mouse. */
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      s.current.raw.x = (e.clientX / window.innerWidth) * 2 - 1
      s.current.raw.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  /* Everything that never moves is written once: the fins, the niches, the
     cables, the floor strips, and the first pose of the panels and halos. */
  useLayoutEffect(() => {
    const ribCount = Math.floor(TRAVEL / 1.55) + 2
    if (ribs.current) {
      let n = 0
      for (const side of [-1, 1]) {
        for (let i = 0; i < ribCount; i++) {
          dummy.position.set(side * (HALF_W - 0.06), FLOOR_Y + WALL_H / 2, START_Z - 2 - i * 1.55)
          dummy.rotation.set(0, 0, 0)
          dummy.scale.set(1, 1, 1)
          dummy.updateMatrix()
          ribs.current.setMatrixAt(n++, dummy.matrix)
        }
      }
      ribs.current.instanceMatrix.needsUpdate = true
    }

    if (strips.current) {
      let n = 0
      for (const side of [-1, 1]) {
        dummy.position.set(side * (HALF_W - 0.34), FLOOR_Y + 0.01, START_Z - TRAVEL / 2)
        dummy.rotation.set(0, 0, 0)
        dummy.scale.set(1, 1, TRAVEL)
        dummy.updateMatrix()
        strips.current.setMatrixAt(n++, dummy.matrix)
      }
      strips.current.instanceMatrix.needsUpdate = true
    }

    if (bands.current) {
      let n = 0
      for (const side of [-1, 1]) {
        for (const y of [-0.92, 1.14]) {
          dummy.position.set(side * (HALF_W - 0.035), y, START_Z - TRAVEL / 2)
          dummy.rotation.set(0, 0, 0)
          dummy.scale.set(1, 1, TRAVEL)
          dummy.updateMatrix()
          bands.current.setMatrixAt(n++, dummy.matrix)
        }
      }
      bands.current.instanceMatrix.needsUpdate = true
    }

    SLABS.forEach((slab, i) => {
      const wallX = slab.side * HALF_W

      if (niches.current) {
        dummy.position.set(wallX + slab.side * 0.13, slab.y, slab.z)
        dummy.rotation.set(0, -slab.side * 0.75, 0)
        dummy.scale.set(1, slab.h + 0.34, slab.w + 0.34)
        dummy.updateMatrix()
        niches.current.setMatrixAt(i, dummy.matrix)
      }

      if (halos.current) {
        dummy.position.set(wallX - slab.side * 0.395, slab.y, slab.z)
        dummy.rotation.set(0, -slab.side * 0.75, 0)
        dummy.scale.set(1, slab.h + 0.13, slab.w + 0.13)
        dummy.updateMatrix()
        halos.current.setMatrixAt(i, dummy.matrix)
        halos.current.setColorAt(i, tint.copy(slab.tint).multiplyScalar(0.2))
      }

      if (cables.current) {
        const top = CEIL_Y - 0.02
        const bottom = slab.y + slab.h / 2
        dummy.position.set(wallX - slab.side * 0.1, (top + bottom) / 2, slab.z)
        dummy.rotation.set(0, 0, 0)
        dummy.scale.set(1, Math.max(top - bottom, 0.05), 1)
        dummy.updateMatrix()
        cables.current.setMatrixAt(i, dummy.matrix)
      }

      placePanel(panels.current, dummy, i, 0)
    })

    for (const mesh of [panels, halos, cores, niches, cables, ribs, strips, bands]) {
      if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true
    }
    if (halos.current?.instanceColor) halos.current.instanceColor.needsUpdate = true
    if (cores.current?.instanceColor) cores.current.instanceColor.needsUpdate = true
  }, [dummy, tint])

  /* One pose function shared by the animated loop and the reduced motion path. */
  const pose = (instant: boolean, dt: number) => {
    const walk = MathUtils.clamp(progress, 0, 1)
    const now = s.current

    now.travel = instant ? walk : MathUtils.damp(now.travel, walk, 4.2, dt)
    // The pointer is smoothed here rather than read raw, so a fast flick steers
    // instead of snapping the corridor sideways.
    now.px = instant ? 0 : MathUtils.damp(now.px, now.raw.x, 2.6, dt)
    now.py = instant ? 0 : MathUtils.damp(now.py, now.raw.y, 2.6, dt)
    now.time = instant ? 0 : now.time + dt

    // A slow drift, so a still page is not a photograph.
    const driftY = instant ? 0 : Math.sin(now.time * 0.34) * 0.035
    const driftRoll = instant ? 0 : Math.sin(now.time * 0.21) * 0.007

    const z = START_Z - now.travel * TRAVEL
    const x = now.px * 0.22
    const y = EYE_Y - now.py * 0.24 + driftY

    camera.position.set(x, y, z)
    look.set(x * 0.34 + SLABS[MathUtils.clamp(Math.round(active), 0, COUNT - 1)].side * 0.85, y * 0.5 + 0.04, z - 9)
    camera.up.set(0, 1, 0)
    camera.lookAt(look)
    camera.rotateZ(-now.px * 0.022 + driftRoll)

    if (lamp.current) lamp.current.position.set(x * 0.5, y - 0.42, z - 0.8)

    // Each slab's edge takes the light as the page reaches it.
    const focus = MathUtils.clamp(Math.round(active), 0, COUNT - 1)
    for (let i = 0; i < COUNT; i++) {
      const want = i === focus ? 1 : 0.3
      const heat = instant ? want : MathUtils.damp(now.heat[i], want, 5.5, dt)
      now.heat[i] = heat
      placePanel(panels.current, dummy, i, heat)
      if (halos.current) {
        halos.current.setColorAt(i, tint.copy(SLABS[i].tint).multiplyScalar(0.3 + 0.7 * heat))
      }
      if (cores.current) {
        cores.current.setColorAt(i, tint.copy(HOT).multiplyScalar(0.22 + 0.78 * heat))
      }
    }
    if (panels.current) panels.current.instanceMatrix.needsUpdate = true
    if (halos.current?.instanceColor) halos.current.instanceColor.needsUpdate = true
    if (cores.current?.instanceColor) cores.current.instanceColor.needsUpdate = true

    const slab = SLABS[focus]
    if (slabLight.current) {
      const lx = slab.side * HALF_W - slab.side * 0.9
      const ly = slab.y + 0.1
      if (instant) slabLight.current.position.set(lx, ly, slab.z)
      else {
        slabLight.current.position.x = MathUtils.damp(slabLight.current.position.x, lx, 6, dt)
        slabLight.current.position.y = MathUtils.damp(slabLight.current.position.y, ly, 6, dt)
        slabLight.current.position.z = MathUtils.damp(slabLight.current.position.z, slab.z, 6, dt)
      }
    }
  }

  useFrame((_, delta) => {
    if (reduced) return // Stage holds a still frame; the effect below poses it.
    pose(false, Math.min(delta, 0.05))
  })

  /* First paint, a still frame, and every prop change while motion is reduced. */
  useLayoutEffect(() => {
    // Under reduced motion the shared Stage runs frameloop="demand", so this is
    // what keeps the corridor following scroll and `active`. In the animated
    // path it is a no-op invalidate on the next frame.
    if (reduced) pose(true, 0)
    invalidate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, progress, active, invalidate])

  useLayoutEffect(() => {
    pose(true, 0)
    invalidate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <fogExp2 attach="fog" args={['#07070b', 0.045]} />

      {/* Cold ambient and the light the walker carries. */}
      <ambientLight intensity={0.95} color="#8e9bb4" />
      <pointLight
        ref={lamp}
        color="#c9d4e8"
        intensity={26}
        distance={22}
        decay={2}
        position={[0, EYE_Y + 0.32, START_Z - 0.8]}
      />
      {/* The edge light of the slab in view, spilled into the corridor. */}
      <pointLight
        ref={slabLight}
        color="#a9c2e6"
        intensity={9}
        distance={5}
        decay={2}
        position={[SLABS[0].side * HALF_W - SLABS[0].side * 0.9, SLABS[0].y, SLABS[0].z]}
      />

      {/* The shell: one box, seen from the inside. */}
      <mesh position={[0, FLOOR_Y + WALL_H / 2, START_Z - TRAVEL / 2]} frustumCulled={false}>
        <boxGeometry args={[HALF_W * 2, WALL_H, TRAVEL + 8]} />
        <meshStandardMaterial color="#1e1f26" roughness={0.88} metalness={0.02} side={BackSide} />
      </mesh>

      {/* A floor that takes the lamp: the one surface with a sheen. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, FLOOR_Y + 0.004, START_Z - TRAVEL / 2]}>
        <planeGeometry args={[HALF_W * 2, TRAVEL + 8]} />
        <meshStandardMaterial color="#14151a" roughness={0.34} metalness={0.25} />
      </mesh>

      {/* Fins along both walls: the rhythm that sells the depth. */}
      <instancedMesh ref={ribs} args={[undefined, undefined, (Math.floor(TRAVEL / 1.55) + 2) * 2]} frustumCulled={false}>
        <boxGeometry args={[0.14, WALL_H, 0.07]} />
        <meshStandardMaterial color="#22232a" roughness={0.8} metalness={0.14} />
      </instancedMesh>

      {/* Two guide strips on the floor, running the length of the walk. */}
      <instancedMesh ref={strips} args={[undefined, undefined, 2]} frustumCulled={false}>
        <boxGeometry args={[0.035, 0.004, 1]} />
        <meshBasicMaterial color="#4a4e5a" toneMapped={false} />
      </instancedMesh>

      {/* Two courses along each wall: something for the light to catch. */}
      <instancedMesh ref={bands} args={[undefined, undefined, 4]} frustumCulled={false}>
        <boxGeometry args={[0.06, 0.1, 1]} />
        <meshStandardMaterial color="#2a2c33" roughness={0.66} metalness={0.15} />
      </instancedMesh>

      {/* Niches cut into the wall, the slab's edge light, the slab, its cable. */}
      <instancedMesh ref={niches} args={[undefined, undefined, COUNT]} frustumCulled={false}>
        <boxGeometry args={[0.32, 1, 1]} />
        <meshStandardMaterial color="#0a0a0e" roughness={1} metalness={0} />
      </instancedMesh>

      <instancedMesh ref={halos} args={[undefined, undefined, COUNT]} frustumCulled={false}>
        <boxGeometry args={[0.02, 1, 1]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </instancedMesh>

      <instancedMesh ref={cores} args={[undefined, undefined, COUNT]} frustumCulled={false}>
        <boxGeometry args={[0.012, 1, 1]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </instancedMesh>

      <instancedMesh ref={panels} args={[undefined, undefined, COUNT]} frustumCulled={false}>
        <boxGeometry args={[0.24, 1, 1]} />
        <meshStandardMaterial color="#2a2c36" roughness={0.62} metalness={0.2} />
      </instancedMesh>

      <instancedMesh ref={cables} args={[undefined, undefined, COUNT]} frustumCulled={false}>
        <cylinderGeometry args={[0.008, 0.008, 1, 5, 1]} />
        <meshStandardMaterial color="#2a2b31" roughness={0.6} metalness={0.5} />
      </instancedMesh>
    </>
  )
}

/* ---------------------------------------------------------------- helpers */

/** One panel in its niche: pushed out of the wall a little when it is in view. */
function placePanel(
  mesh: InstancedMesh | null,
  dummy: Object3D,
  i: number,
  heat: number,
) {
  if (!mesh) return
  const slab = SLABS[i]
  const wallX = slab.side * HALF_W
  dummy.position.set(wallX - slab.side * (0.28 + 0.05 * heat), slab.y, slab.z)
  dummy.rotation.set(0, -slab.side * 0.75, 0)
  dummy.scale.set(1, slab.h, slab.w)
  dummy.updateMatrix()
  mesh.setMatrixAt(i, dummy.matrix)
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return reduced
}
