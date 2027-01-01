import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Page 6, the scene half: a dark room with five printed sheets hanging in it.
 *
 * No document, and no type: every label on this page is HTML in the overlay
 * band. The sheets carry only paper, a printed rule and an ink plate, so the
 * room reads as a room and the overlay does the talking.
 *
 * The page entry owns all input. This file never listens for wheel, drag, key or
 * pointer events; it follows `progress` (0..1 along the camera path) and
 * `active` (0..4, the nearest sheet) and adds nothing but a slow drift.
 *
 * Every allocation is disposed: one paper texture, one shared plane geometry,
 * one instanced mesh per repeated piece, five sheet materials. No post-
 * processing, no shadows, nothing that runs when the Stage stops the loop.
 */

const PW = 2.2
const PH = 2.9333
const SPACING = 8.4
const FOV = 42
/** Portrait opens the lens: the same sheet size buys the neighbour, the wires and the floor. */
const PORTRAIT_FOV = 70
const FLOOR_Y = -1.78
const PAPER = '#efe9df'
const INK = '#161511'
/** The ink plate reads as a printed block, not a hole punched in the paper. */
const PLATE = '#8a8275'
const ACCENT = '#ff4a1c'

const SHEETS = 5
const CEIL_Y = 3.9
const BACK_Z = -8.6 - (SHEETS - 1) * SPACING
/** Portrait: the sheet centre sits this far above the frame centre, as a share of the height. */
const LIFT = 0.19

/* The room is lit for the wide frame. On a phone the same light leaves the floor
   and the far wall at the edge of black, so portrait lifts the room surfaces and
   the ambient a little: the landscape values are untouched. */
const ROOM: { floor: [string, string]; ceiling: [string, string]; wall: [string, string] } = {
  floor: ['#131316', '#1c1c21'],
  ceiling: ['#0e0e10', '#17181c'],
  wall: ['#151518', '#24252b'],
}

const wideOf = (aspect: number) => Math.min(1, Math.max(0, (aspect - 0.9) / 0.7))
const fovOf = (aspect: number) => PORTRAIT_FOV + (FOV - PORTRAIT_FOV) * wideOf(aspect)
const tanOf = (aspect: number) => Math.tan((fovOf(aspect) * Math.PI) / 360)

/** Where a sheet hangs. A little off the axis, so the path is not a tunnel. */
function sheetCentre(i: number) {
  return new THREE.Vector3(Math.sin(i * 1.9) * 1.5, Math.sin(i * 1.3) * 0.22, -i * SPACING)
}

/** Printed marks per sheet, in sheet-local units. No letters anywhere. */
const MARKS: { rule: [number, number, number, number]; plate?: [number, number, number, number] }[] = [
  { rule: [0.42, 0.022, -0.86, 0.62] },
  { rule: [0.3, 0.022, -0.86, 1.06], plate: [0.5, 0.32, 0.02, -0.24] },
  { rule: [0.5, 0.022, -0.82, 1.06], plate: [0.44, 0.4, -0.06, -0.2] },
  { rule: [0.26, 0.022, -0.9, 1.06], plate: [0.56, 0.3, 0.0, -0.3] },
  { rule: [0.36, 0.022, -0.88, 1.06], plate: [0.4, 0.4, 0.1, -0.16] },
]

export default function Scene({ progress, active }: { progress: number; active: number }) {
  const camera = useThree((s) => s.camera)
  const invalidate = useThree((s) => s.invalidate)
  const fogRef = useRef<THREE.FogExp2 | null>(null)
  const ambRef = useRef<THREE.AmbientLight | null>(null)
  const roomRef = useRef<{
    floor?: THREE.MeshStandardMaterial
    ceiling?: THREE.MeshStandardMaterial
    wall?: THREE.MeshStandardMaterial
  }>({})
  const roomColours = useMemo(
    () => ({
      floor: [new THREE.Color(ROOM.floor[0]), new THREE.Color(ROOM.floor[1])] as const,
      ceiling: [new THREE.Color(ROOM.ceiling[0]), new THREE.Color(ROOM.ceiling[1])] as const,
      wall: [new THREE.Color(ROOM.wall[0]), new THREE.Color(ROOM.wall[1])] as const,
    }),
    [],
  )

  const paper = usePaperTexture()
  const plane = useMemo(() => new THREE.PlaneGeometry(PW, PH), [])

  useEffect(() => () => plane.dispose(), [plane])

  /* Open on the sheet the page starts at, so a deep link does not fly in. */
  const startAt = useMemo(() => {
    const p0 = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0
    const a0 = Number.isFinite(active) ? Math.min(SHEETS - 1, Math.max(0, Math.round(active))) : 0
    const along0 = p0 * (SHEETS - 1)
    return Math.abs(along0 - a0) <= 1.2 ? along0 : a0
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  /* Portrait only: a pool of light on the floor under each sheet, so the room
     stays dark and falls off to black instead of reading as a lit grey slab.
     Additive, one instanced draw, invisible in landscape where the room already
     has its own falloff. */
  const pools = useMemo(() => {
    const size = 128
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    if (ctx) {
      const glow = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
      glow.addColorStop(0, 'rgba(255, 246, 230, 0.5)')
      glow.addColorStop(0.5, 'rgba(255, 246, 230, 0.16)')
      glow.addColorStop(1, 'rgba(255, 246, 230, 0)')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, size, size)
    }
    const map = new THREE.CanvasTexture(canvas)
    map.colorSpace = THREE.SRGBColorSpace
    const geometry = new THREE.PlaneGeometry(8, 8)
    const material = new THREE.MeshBasicMaterial({
      map,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    })
    const mesh = new THREE.InstancedMesh(geometry, material, SHEETS)
    const matrix = new THREE.Matrix4()
    const flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0))
    const scale = new THREE.Vector3(1, 1, 1)
    for (let i = 0; i < SHEETS; i++) {
      const c = sheetCentre(i)
      matrix.compose(new THREE.Vector3(c.x, FLOOR_Y + 0.006, c.z - 0.6), flat, scale)
      mesh.setMatrixAt(i, matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
    mesh.frustumCulled = false
    return { mesh, geometry, material, map }
  }, [])

  useEffect(
    () => () => {
      pools.geometry.dispose()
      pools.material.dispose()
      pools.map.dispose()
      pools.mesh.dispose()
    },
    [pools],
  )

  const at = useRef(startAt)
  const mats = useRef<(THREE.MeshBasicMaterial | null)[]>([])
  const groups = useRef<(THREE.Group | null)[]>([])
  const tmpEye = useMemo(() => new THREE.Vector3(), [])
  const tmpLook = useMemo(() => new THREE.Vector3(), [])

  /* How far back to stand.
     Landscape is fixed: it steps back and slides off axis so the hall, the wires
     and the next sheet are all in frame.
     Portrait opens the lens to 62 degrees and fits the sheet to 40% of the canvas
     height and no more than 72% of its width. The wider lens is what brings the
     neighbouring sheet, the ribs and the floor into the same frame; the look
     point drops below the sheet so the paper sits high and its bottom edge stays
     clear of the copy band. */
  const eyeFor = (centre: THREE.Vector3, aspect: number, out: THREE.Vector3) => {
    const tanV = tanOf(aspect)
    const wide = wideOf(aspect)
    const portraitBack = Math.max(
      PH / (2 * 0.34 * tanV),
      PW / (2 * 0.66 * tanV * Math.max(0.2, aspect)),
    )
    const landscapeBack =
      Math.max(((PH / 2) * 1.16) / tanV, ((PW / 2) * 1.14) / (tanV * Math.max(0.2, aspect))) * 1.5
    const back = portraitBack + (landscapeBack - portraitBack) * wide
    return out.set(centre.x - back * (0.3 * wide + 0.38 * (1 - wide)), centre.y + 0.08 * wide, centre.z + back)
  }

  /* First frame: stand in front of sheet one, also for reduced motion where the
     Stage renders a single still. */
  useEffect(() => {
    const centre = sheetCentre(0)
    const aspect0 = camera.type === 'PerspectiveCamera' ? (camera as THREE.PerspectiveCamera).aspect : 1.6
    if (camera.type === 'PerspectiveCamera') {
      const cam = camera as THREE.PerspectiveCamera
      cam.fov = fovOf(aspect0)
      cam.updateProjectionMatrix()
    }
    eyeFor(centre, aspect0, tmpEye)
    const wide0 = wideOf(aspect0)
    const tanV = tanOf(aspect0)
    const back0 = tmpEye.z - centre.z
    camera.position.copy(tmpEye)
    camera.lookAt(
      centre.x + 0.1 * (1 - wide0),
      centre.y - LIFT * 2 * back0 * tanV * (1 - wide0),
      centre.z - SPACING * 0.2 * (1 - wide0),
    )
    invalidate()
  }, [camera, invalidate, tmpEye])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const last = SHEETS - 1
    const p = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0
    const a = Number.isFinite(active) ? Math.min(last, Math.max(0, Math.round(active))) : 0

    /* progress is the whole path; active is the sheet it belongs to. They agree,
       so the pair also covers a page that only moves one of them. */
    const along = p * last
    const target = Math.abs(along - a) <= 1.2 ? along : a
    if (state.clock.elapsedTime < 0.5) at.current = target
    else at.current += (target - at.current) * (1 - Math.exp(-5.5 * dt))
    at.current = Math.min(last, Math.max(0, at.current))

    const i = Math.min(last - 1, Math.max(0, Math.floor(at.current)))
    const f = Math.min(1, Math.max(0, at.current - i))
    const ease = f * f * (3 - 2 * f)
    const aspect = state.size.height > 0 ? state.size.width / state.size.height : 1.6
    const from = sheetCentre(i)
    const to = sheetCentre(Math.min(last, i + 1))

    const wide = wideOf(aspect)
    const tanV = tanOf(aspect)
    if (camera.type === 'PerspectiveCamera') {
      const cam = camera as THREE.PerspectiveCamera
      const want = fovOf(aspect)
      if (Math.abs(cam.fov - want) > 0.01) {
        cam.fov = want
        cam.updateProjectionMatrix()
      }
    }
    eyeFor(from, aspect, tmpEye)
    eyeFor(to, aspect, tmpLook)
    const eye = tmpEye.lerp(tmpLook, ease)

    /* Landscape looks past the sheet it is on, down the hall, so the neighbour
       and the floor stay in frame. Portrait looks below the sheet, which lifts
       the paper clear of the copy band. */
    const back = eye.z - (from.z + (to.z - from.z) * ease)
    const lift = LIFT * 2 * back * tanV * (1 - wide)
    const look = tmpLook.set(
      from.x + (to.x - from.x) * ease - 0.35 * wide + 0.1 * (1 - wide),
      from.y + (to.y - from.y) * ease - lift - 0.04 * wide,
      from.z + (to.z - from.z) * ease - SPACING * (0.24 * wide + 0.2 * (1 - wide)),
    )

    if (fogRef.current) fogRef.current.density = 0.01 + (0.048 - 0.01) * wide
    const phone = 1 - wide
    if (ambRef.current) ambRef.current.intensity = 0.5 + 0.22 * phone
    pools.material.opacity = 0.9 * phone
    const floorMat = roomRef.current.floor
    if (floorMat) floorMat.color.lerpColors(roomColours.floor[0], roomColours.floor[1], phone)
    const ceilMat = roomRef.current.ceiling
    if (ceilMat) ceilMat.color.lerpColors(roomColours.ceiling[0], roomColours.ceiling[1], phone)
    const wallMat = roomRef.current.wall
    if (wallMat) wallMat.color.lerpColors(roomColours.wall[0], roomColours.wall[1], phone)

    const clock = state.clock.elapsedTime
    eye.x += Math.sin(clock * 0.33) * 0.05
    eye.y += Math.cos(clock * 0.26) * 0.03

    /* Opening and any large reframe land at once; the rest glides. */
    if (state.clock.elapsedTime < 0.5 || camera.position.distanceTo(eye) > 2.5) camera.position.copy(eye)
    else camera.position.lerp(eye, 1 - Math.exp(-7 * dt))
    camera.lookAt(look)

    for (let n = 0; n < SHEETS; n++) {
      const level = Math.max(0, 1 - Math.abs(at.current - n) * 0.9)
      const material = mats.current[n]
      if (material) material.color.setScalar(0.52 + 0.48 * level)
      const group = groups.current[n]
      if (group) group.rotation.y = Math.sin(n * 1.7) * 0.05 + Math.sin(clock * 0.21 + n) * 0.006
    }
  })

  return (
    <>
      <color attach="background" args={['#08080a']} />
      <fogExp2 attach="fog" args={['#08080a', 0.048]} ref={fogRef} />

      <ambientLight intensity={0.5} color="#cfc7ba" ref={ambRef} />
      <directionalLight position={[4, 7, 6]} intensity={1.3} color="#fff2e2" />
      <directionalLight position={[-6, 3, -2]} intensity={0.45} color="#9fb0c8" />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, FLOOR_Y, -8]}>
        <planeGeometry args={[90, 90]} />
        <meshStandardMaterial
          color={ROOM.floor[0]}
          roughness={0.95}
          metalness={0}
          ref={(node) => {
            if (node) roomRef.current.floor = node
          }}
        />
      </mesh>

      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, CEIL_Y, -12]}>
        <planeGeometry args={[90, 90]} />
        <meshStandardMaterial
          color={ROOM.ceiling[0]}
          roughness={0.98}
          metalness={0}
          ref={(node) => {
            if (node) roomRef.current.ceiling = node
          }}
        />
      </mesh>

      <mesh position={[0, 0.6, BACK_Z]}>
        <planeGeometry args={[90, 26]} />
        <meshStandardMaterial
          color={ROOM.wall[0]}
          roughness={0.96}
          metalness={0}
          ref={(node) => {
            if (node) roomRef.current.wall = node
          }}
        />
      </mesh>

      <primitive object={pools.mesh} />

      <Slats />
      <Wires />

      {MARKS.map((mark, i) => {
        const centre = sheetCentre(i)
        return (
          <group
            key={i}
            position={[centre.x, centre.y, centre.z]}
            ref={(node) => {
              groups.current[i] = node
            }}
          >
            <mesh position={[0, 0, -0.012]}>
              <planeGeometry args={[PW + 0.07, PH + 0.07]} />
              <meshStandardMaterial color="#121214" roughness={0.92} metalness={0} />
            </mesh>

            <mesh geometry={plane}>
              <meshBasicMaterial
                map={paper}
                toneMapped={false}
                ref={(node) => {
                  mats.current[i] = node
                }}
              />
            </mesh>

            <mesh position={[mark.rule[2], mark.rule[3], 0.004]}>
              <planeGeometry args={[mark.rule[0], mark.rule[1]]} />
              <meshBasicMaterial color={ACCENT} toneMapped={false} />
            </mesh>

            {mark.plate && (
              <mesh position={[mark.plate[2], mark.plate[3], 0.004]}>
                <planeGeometry args={[mark.plate[0], mark.plate[1]]} />
                <meshBasicMaterial color={PLATE} toneMapped={false} />
              </mesh>
            )}
          </group>
        )
      })}

      <Dust />
    </>
  )
}

/* ------------------------------------------------------------------ pieces */

/** Paper grain, one texture for all five sheets. 256 is plenty at this size. */
function usePaperTexture() {
  const texture = useMemo(() => {
    const size = 256
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.fillStyle = PAPER
      ctx.fillRect(0, 0, size, size)
      const image = ctx.getImageData(0, 0, size, size)
      for (let i = 0; i < image.data.length; i += 4) {
        const grain = (Math.random() - 0.5) * 9
        image.data[i] += grain
        image.data[i + 1] += grain
        image.data[i + 2] += grain
      }
      ctx.putImageData(image, 0, 0)
    }
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.wrapS = THREE.ClampToEdgeWrapping
    tex.wrapT = THREE.ClampToEdgeWrapping
    tex.anisotropy = 4
    return tex
  }, [])

  useEffect(() => () => texture.dispose(), [texture])
  return texture
}

/** Vertical ribs down both walls: one instanced draw for the lot. */
function Slats() {
  const built = useMemo(() => {
    const geometry = new THREE.BoxGeometry(0.08, 6.2, 0.34)
    const material = new THREE.MeshStandardMaterial({ color: '#232327', roughness: 0.9, metalness: 0 })
    const spots: [number, number, number][] = []
    for (let z = 6; z > -44; z -= 1.5) {
      spots.push([-6.2, 1.35, z])
      spots.push([6.2, 1.35, z])
    }
    const mesh = new THREE.InstancedMesh(geometry, material, spots.length)
    const matrix = new THREE.Matrix4()
    spots.forEach(([x, y, z], i) => {
      matrix.makeTranslation(x, y, z)
      mesh.setMatrixAt(i, matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.frustumCulled = false
    return { mesh, geometry, material }
  }, [])

  useEffect(
    () => () => {
      built.geometry.dispose()
      built.material.dispose()
      built.mesh.dispose()
    },
    [built],
  )

  return <primitive object={built.mesh} />
}

/** Two thin wires per sheet, holding it from above: one instanced draw. */
function Wires() {
  const built = useMemo(() => {
    const geometry = new THREE.BoxGeometry(0.012, 2.1, 0.012)
    const material = new THREE.MeshStandardMaterial({ color: '#2a2a2d', roughness: 0.8, metalness: 0.2 })
    const mesh = new THREE.InstancedMesh(geometry, material, SHEETS * 2)
    const matrix = new THREE.Matrix4()
    for (let i = 0; i < SHEETS; i++) {
      const c = sheetCentre(i)
      const top = c.y + PH / 2 + 1.05
      matrix.makeTranslation(c.x - PW * 0.34, top, c.z)
      mesh.setMatrixAt(i * 2, matrix)
      matrix.makeTranslation(c.x + PW * 0.34, top, c.z)
      mesh.setMatrixAt(i * 2 + 1, matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
    mesh.frustumCulled = false
    return { mesh, geometry, material }
  }, [])

  useEffect(
    () => () => {
      built.geometry.dispose()
      built.material.dispose()
      built.mesh.dispose()
    },
    [built],
  )

  return <primitive object={built.mesh} />
}

/** Dust in the room: one draw, drifting, never spinning. */
function Dust() {
  const built = useMemo(() => {
    const total = 320
    const positions = new Float32Array(total * 3)
    for (let i = 0; i < total; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 13
      positions[i * 3 + 1] = FLOOR_Y + Math.random() * 5.2
      positions[i * 3 + 2] = 5 - Math.random() * 44
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

    const sprite = document.createElement('canvas')
    sprite.width = 32
    sprite.height = 32
    const ctx = sprite.getContext('2d')
    if (ctx) {
      const dot = ctx.createRadialGradient(16, 16, 0, 16, 16, 16)
      dot.addColorStop(0, 'rgba(242, 238, 231, 0.85)')
      dot.addColorStop(1, 'rgba(242, 238, 231, 0)')
      ctx.fillStyle = dot
      ctx.fillRect(0, 0, 32, 32)
    }
    const map = new THREE.CanvasTexture(sprite)
    map.colorSpace = THREE.SRGBColorSpace

    const material = new THREE.PointsMaterial({
      size: 0.035,
      map,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      sizeAttenuation: true,
    })
    const points = new THREE.Points(geometry, material)
    points.frustumCulled = false
    return { points, geometry, material, map }
  }, [])

  useEffect(
    () => () => {
      built.geometry.dispose()
      built.material.dispose()
      built.map.dispose()
    },
    [built],
  )

  useFrame((state) => {
    const t = state.clock.elapsedTime
    built.points.rotation.y = t * 0.012
    built.points.position.y = Math.sin(t * 0.14) * 0.06
  })

  return <primitive object={built.points} />
}
