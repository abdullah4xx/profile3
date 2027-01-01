import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text3D } from '@react-three/drei'
import * as THREE from 'three'
import font from './font'
import type { Copy } from './copy'

/** Cap height of the face, in em. Read off the converted glyphs (yMax 730 / 1000). */
const CAP = 0.73
/** Cap-to-cap distance. Tight, so the three lines read as one block. */
const LEAD = 0.8
const TRACK = 0.02
const SIZE = 1

const advance = (ch: string) => (font.glyphs[ch]?.ha ?? 0) / font.resolution

/** Width of the widest line, in the scene's units. The camera framing is set from it. */
export function blockWidth(lines: string[]): number {
  return Math.max(
    ...lines.map((line) => {
      const chars = line.split('')
      return chars.reduce((sum, ch) => sum + advance(ch), 0) + TRACK * (chars.length - 1)
    }),
  )
}

type Placed = { ch: string; key: string; x: number; y: number; half: number }

export default function Name({ copy }: { copy: Copy }) {
  const pivots = useRef<(THREE.Group | null)[]>([])

  const placed = useMemo(() => {
    const out: Placed[] = []
    copy.lines.forEach((line, row) => {
      const chars = line.split('')
      const widths = chars.map(advance)
      const width = widths.reduce((sum, w) => sum + w, 0) + TRACK * (chars.length - 1)
      const y = (1 - row) * LEAD
      let x = -width / 2
      chars.forEach((ch, i) => {
        out.push({ ch, key: `${row}-${i}-${ch}`, x: x + widths[i] / 2, y, half: widths[i] / 2 })
        x += widths[i] + TRACK
      })
    })
    return out
  }, [copy.lines])

  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#f2eee7', roughness: 0.44, metalness: 0.04 }),
    [],
  )
  useLayoutEffect(() => () => material.dispose(), [material])

  const probe = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, delta) => {
    const { camera, pointer } = state
    const t = state.clock.elapsedTime
    // pointer in the plane of the type, so a letter can be told where the cursor is
    for (let i = 0; i < placed.length; i++) {
      const pivot = pivots.current[i]
      if (!pivot) continue
      pivot.getWorldPosition(probe)
      probe.project(camera)
      const dx = probe.x - pointer.x
      const dy = probe.y - pointer.y
      const leanY = THREE.MathUtils.clamp(dx * 0.3, -0.3, 0.3)
      const leanX = THREE.MathUtils.clamp(dy * 0.24, -0.24, 0.24)
      const leanZ = -dx * 0.035
      const idle = Math.sin(t * 0.5 + i * 0.7) * 0.012
      const rate = 5.5 + (i % 4) * 1.4
      pivot.rotation.y = THREE.MathUtils.damp(pivot.rotation.y, leanY + idle, rate, delta)
      pivot.rotation.x = THREE.MathUtils.damp(pivot.rotation.x, leanX, rate, delta)
      pivot.rotation.z = THREE.MathUtils.damp(pivot.rotation.z, leanZ, rate * 0.7, delta)
    }
  })

  return (
    <group>
      {placed.map((p, i) => (
        <group key={p.key} position={[p.x, p.y + CAP / 2, (p.y / LEAD) * 0.09]}>
          <group ref={(el) => { pivots.current[i] = el }}>
            <Text3D
              font={font as unknown as Parameters<typeof Text3D>[0]['font']}
              size={SIZE}
              height={0.17}
              curveSegments={6}
              bevelEnabled
              bevelThickness={0.014}
              bevelSize={0.009}
              bevelOffset={0}
              bevelSegments={2}
              material={material}
              position={[-p.half, -CAP / 2, 0]}
            >
              {p.ch}
            </Text3D>
          </group>
        </group>
      ))}
    </group>
  )
}
