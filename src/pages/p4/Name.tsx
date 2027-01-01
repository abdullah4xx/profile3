import { useEffect, useLayoutEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import font from './font'
import { leanMaterial, mergeParts, type Part } from './leanBlock'
import type { Copy } from './copy'

/** Cap height of the face, in em. Read off the converted glyphs (yMax 730 / 1000). */
const CAP = 0.73
/** Cap-to-cap distance. Tight, so the three lines read as one block. */
const LEAD = 0.8
const TRACK = 0.02
const SIZE = 1
const DEPTH = 0.17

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

/** The stack is centred on its own ink, so the group's origin is the block's middle. */
export function blockCentre(lines: string[]) {
  const n = lines.length
  const bottom = CAP / 2 + (2 - n) * LEAD
  const top = CAP / 2 + LEAD + CAP
  return (top + bottom) / 2
}

export function blockSize(lines: string[]) {
  return { width: blockWidth(lines), height: LEAD * (lines.length - 1) + CAP }
}

type Placed = { ch: string; key: string; x: number; y: number; half: number; depth: number }

/**
 * The name in the room, in the site's own serif.
 *
 * Every letter is extruded and merged into one geometry, so the whole block is a
 * single draw call. The lean lives in the shader: each vertex knows its letter's
 * pivot, so the letters still turn one at a time, away from the pointer.
 */
export default function Name({ copy, ndc }: { copy: Copy; ndc: Ndc }) {
  const placed = useMemo(() => {
    const out: Placed[] = []
    const centre = blockCentre(copy.lines)
    copy.lines.forEach((line, row) => {
      const chars = line.split('')
      const widths = chars.map(advance)
      const width = widths.reduce((sum, w) => sum + w, 0) + TRACK * (chars.length - 1)
      const y = (1 - row) * LEAD - centre
      let x = -width / 2
      chars.forEach((ch, i) => {
        out.push({
          ch,
          key: `${row}-${i}-${ch}`,
          x: x + widths[i] / 2,
          y,
          half: widths[i] / 2,
          depth: (1 - row) * 0.09,
        })
        x += widths[i] + TRACK
      })
    })
    return out
  }, [copy.lines])

  const lean = useMemo(() => leanMaterial(), [])

  const geometry = useMemo(() => {
    const face = new FontLoader().parse(font as unknown as Parameters<FontLoader['parse']>[0])
    const parts: Part[] = placed.map((p, i) => {
      const g = new TextGeometry(p.ch, {
        font: face,
        size: SIZE,
        depth: DEPTH,
        curveSegments: 6,
        bevelEnabled: true,
        bevelThickness: 0.014,
        bevelSize: 0.009,
        bevelOffset: 0,
        bevelSegments: 2,
      })
      g.translate(p.x - p.half, p.y, p.depth)
      return {
        geometry: g,
        pivot: new THREE.Vector3(p.x, p.y + CAP / 2, p.depth),
        phase: i * 0.7,
        strength: 1,
      }
    })
    return mergeParts(parts)
  }, [placed])

  useLayoutEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => () => lean.material.dispose(), [lean])

  useFrame((state) => {
    lean.pointer.value.lerp(pointerOf(state.pointer), 0.14)
    lean.time.value = state.clock.elapsedTime
  })

  return (
    <>
      <mesh geometry={geometry} material={lean.material} />
      <NdcSetter lean={lean} ndc={ndc} />
    </>
  )
}

export type Ndc = { x: number; y: number; y0: number }

function NdcSetter({ lean, ndc }: { lean: ReturnType<typeof leanMaterial>; ndc: Ndc }) {
  useFrame(() => {
    lean.scale.value.set(ndc.x, ndc.y)
    lean.offset.value.set(0, ndc.y0)
  })
  return null
}

const scratch = new THREE.Vector2()
function pointerOf(p: { x: number; y: number }) {
  return scratch.set(p.x, p.y)
}
