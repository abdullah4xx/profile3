import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { buildTerrain, path, peaks } from './terrain'

export type Pointer = { x: number; y: number; last: number }

type Props = {
  progress: RefObject<number>
  pointer: RefObject<Pointer>
  active: number | null
  focus: number
  onHover: (index: number | null) => void
  onOpen: (index: number) => void
  label: RefObject<HTMLDivElement | null>
}

const SUN = new THREE.Vector3(-0.6, 0.56, 0.56).normalize()

/* ------------------------------------------------------------------- land */

function Land() {
  const { geometry } = useMemo(() => buildTerrain(), [])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <mesh geometry={geometry} frustumCulled={false}>
      {/* The light is in the vertex colours (see terrain.ts), so this is a read,
          not a shading pass: no lights in the scene, no per-pixel normals. */}
      <meshBasicMaterial vertexColors fog />
    </mesh>
  )
}

/* -------------------------------------------------------------------- sky */

function Sky() {
  const dome = useRef<THREE.Mesh>(null)
  const { camera } = useThree()
  const geometry = useMemo(() => {
    const g = new THREE.SphereGeometry(700, 32, 20)
    const pos = g.attributes.position as THREE.BufferAttribute
    const colors = new Float32Array(pos.count * 3)
    const zenith = new THREE.Color('#06060a')
    const horizon = new THREE.Color('#15161b')
    const warm = new THREE.Color('#3d2318')
    const dir = new THREE.Vector3()
    const c = new THREE.Color()
    for (let i = 0; i < pos.count; i++) {
      dir.set(pos.getX(i), pos.getY(i), pos.getZ(i)).normalize()
      const up = Math.max(0, dir.y)
      c.copy(horizon).lerp(zenith, Math.pow(up, 0.5))
      const az = Math.max(0, dir.x * SUN.x + dir.z * SUN.z)
      c.lerp(warm, Math.pow(az, 5) * Math.exp(-up * 9) * 0.9)
      colors[i * 3] = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return g
  }, [])
  useEffect(() => () => geometry.dispose(), [geometry])

  // Ride with the camera: the dome stays concentric, so every direction of sky is
  // the same distance away and no part of it can fall outside the far plane.
  useLayoutEffect(() => {
    if (dome.current) dome.current.position.copy(camera.position)
  }, [camera])
  useFrame(() => {
    if (dome.current) dome.current.position.copy(camera.position)
  })

  return (
    <mesh ref={dome} geometry={geometry} frustumCulled={false} renderOrder={-1}>
      <meshBasicMaterial
        vertexColors
        side={THREE.BackSide}
        depthWrite={false}
        fog={false}
        toneMapped={false}
      />
    </mesh>
  )
}

/* ------------------------------------------------------------------- rig */

function Rig({
  progress,
  pointer,
  focus,
  label,
  reduced,
}: Omit<Props, 'active' | 'onHover' | 'onOpen'> & { reduced: boolean }) {
  const { camera, size, invalidate } = useThree()
  const look = useRef(new THREE.Vector3())
  const from = useRef(new THREE.Vector3())
  const to = useRef(new THREE.Vector3())
  const wantLook = useRef(new THREE.Vector3())
  const ready = useRef(false)
  const portrait = useRef(false)
  const focusRef = useRef(focus)
  focusRef.current = focus
  const anchor = useRef(new THREE.Vector3())

  // Portrait turns to face the peak it is passing; landscape looks down the basin.
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera
    portrait.current = size.width / size.height < 1
    cam.fov = portrait.current ? 64 : 44
    cam.updateProjectionMatrix()
  }, [camera, size])

  const target = (t: number, outPos: THREE.Vector3, outLook: THREE.Vector3, drift: number) => {
    const p = path.getPointAt(t)
    const ahead = path.getPointAt(Math.min(1, t + 0.05))
    const px = pointer.current.x
    const py = pointer.current.y
    if (portrait.current) {
      // Portrait: stand back down the basin and look up at the peak it is passing,
      // so the summit sits against the sky instead of filling the frame.
      const peak = peaks[focusRef.current] ?? peaks[0]
      const back = path.getPointAt(Math.max(0, t - 0.1))
      outPos.set(
        back.x + px * 2 + Math.sin(t * 19) * drift * 0.4,
        back.y + 40 - py * 1.2 + Math.cos(t * 23) * drift * 0.3,
        back.z,
      )
      outLook.set(
        ahead.x * 0.26 + peak.x * 0.74,
        peak.apex * 0.8 + 6 + py * 3,
        ahead.z * 0.2 + peak.z * 0.8,
      )
      return
    }
    outPos.set(
      p.x + px * 2.6 + Math.sin(t * 19) * drift * 0.5,
      p.y - py * 1.5 + Math.cos(t * 23) * drift * 0.35,
      p.z,
    )
    outLook.set(ahead.x + px * 18, ahead.y + 1 + py * 3, ahead.z)
  }

  // First frame: put the camera on the curve before anything is painted.
  useLayoutEffect(() => {
    if (ready.current) return
    ready.current = true
    target(progress.current, from.current, wantLook.current, 0)
    look.current.copy(wantLook.current)
    camera.position.copy(from.current)
    camera.lookAt(look.current)
  }, [camera, progress])

  useEffect(() => {
    const onScroll = () => invalidate()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [invalidate])

  useFrame((_, delta) => {
    const t = Math.min(1, Math.max(0, progress.current))
    const quiet = Math.min(1, Math.max(0, (performance.now() - pointer.current.last) / 2600))
    target(t, to.current, wantLook.current, quiet)
    const k = reduced ? 1 : 1 - Math.exp(-delta * 3.4)
    from.current.lerp(to.current, k)
    look.current.lerp(wantLook.current, reduced ? 1 : 1 - Math.exp(-delta * 4.2))
    camera.position.copy(from.current)
    camera.lookAt(look.current)

    // The peak the page is on carries its own name: one projection per frame,
    // written straight to the label's transform so React never re-renders here.
    const el = label.current
    if (el) {
      const peak = peaks[focusRef.current] ?? peaks[0]
      anchor.current.set(peak.x, peak.apex + 24, peak.z).project(camera)
      const w = size.width
      const h = size.height
      const x = Math.min(w - 84, Math.max(84, (anchor.current.x * 0.5 + 0.5) * w))
      const y = (-anchor.current.y * 0.5 + 0.5) * h
      const on = anchor.current.z < 1 && y > 84 && y < h - 96
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`
      el.dataset.on = on ? '1' : '0'
    }
  })

  return null
}

/* --------------------------------------------------------------- markers */

function Markers({ active, onHover, onOpen }: Pick<Props, 'active' | 'onHover' | 'onOpen'>) {
  const inst = useRef<THREE.InstancedMesh>(null)

  useLayoutEffect(() => {
    const mesh = inst.current
    if (!mesh) return
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const s = new THREE.Vector3()
    const p = new THREE.Vector3()
    peaks.forEach((peak, i) => {
      const scale = i === active ? 0 : 1
      p.set(peak.x, peak.apex + 17, peak.z)
      s.setScalar(scale)
      m.compose(p, q, s)
      mesh.setMatrixAt(i, m)
    })
    mesh.instanceMatrix.needsUpdate = true
  }, [active])

  const spot = active !== null ? peaks[active] : null

  return (
    <group>
      <instancedMesh ref={inst} args={[undefined, undefined, peaks.length]} frustumCulled={false}>
        <octahedronGeometry args={[3.4, 0]} />
        <meshBasicMaterial color="#f2eee7" toneMapped={false} />
      </instancedMesh>

      {spot && (
        <group position={[spot.x, spot.apex, spot.z]}>
          <mesh position={[0, 27, 0]}>
            <octahedronGeometry args={[5.4, 0]} />
            <meshBasicMaterial color="#ff4a1c" toneMapped={false} />
          </mesh>
          <mesh position={[0, 13.5, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 27, 5]} />
            <meshBasicMaterial color="#ff4a1c" toneMapped={false} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 1.2, 0]}>
            <ringGeometry args={[8.5, 9.2, 48]} />
            <meshBasicMaterial color="#ff4a1c" transparent opacity={0.55} toneMapped={false} />
          </mesh>
        </group>
      )}

      {peaks.map((peak, i) => (
        <mesh
          key={peak.projectId}
          position={[peak.x, peak.apex + 12, peak.z]}
          onPointerOver={(e) => {
            e.stopPropagation()
            onHover(i)
          }}
          onPointerOut={(e) => {
            e.stopPropagation()
            onHover(null)
          }}
          onClick={(e) => {
            e.stopPropagation()
            onOpen(i)
          }}
        >
          <sphereGeometry args={[24, 8, 6]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

/* ------------------------------------------------------------------ scene */

export default function Scene({ progress, pointer, active, focus, onHover, onOpen, label }: Props) {
  const gl = useThree((s) => s.gl)
  const reduced = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )

  useEffect(() => {
    gl.toneMapping = THREE.NoToneMapping
    gl.setClearColor('#0a0a0b', 0)
  }, [gl])

  return (
    <>
      <fog attach="fog" args={['#15161b', 190, 560]} />
      <Sky />
      <Land />
      <Markers active={active} onHover={onHover} onOpen={onOpen} />
      <Rig progress={progress} pointer={pointer} focus={focus} label={label} reduced={reduced} />
    </>
  )
}
