import { useEffect, useLayoutEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import { arabicMetrics, arabicWords } from './arabic'
import { leanMaterial, mergeParts, type Part } from './leanBlock'
import type { Ndc } from './Name'

/**
 * The name in Arabic, as three extruded words.
 *
 * Arabic letters take their shape from their neighbours, so there is no per-letter
 * pivot here: a word leans as a word, and the three words keep the block the Latin
 * lines make on the other locale. The outlines in arabic.ts are the shaped word,
 * already joined, so nothing about the letterforms is redrawn or substituted.
 *
 * Everything below is computed once at module load: a typeface object rebuilt on
 * every render would give the font loader a new key each time and the scene would
 * suspend forever.
 */

const SIZE = 1.25
/** baseline to baseline */
const LEAD = 1.35 * SIZE
/** the space between محمد and أحمد */
const GAP = 0.12 * SIZE
const RES = arabicMetrics.resolution

const unit = (ha: number) => (ha / RES) * SIZE

const widths = arabicWords.map((word) => unit(word.ha))
const baselines = [LEAD / 2, -LEAD / 2, -LEAD / 2]
const centres = [0, (widths[2] + GAP) / 2, -((widths[1] + GAP) / 2)]

const top = Math.max(...arabicWords.map((word, i) => baselines[i] + (word.yMax / RES) * SIZE))
const bottom = Math.min(...arabicWords.map((word, i) => baselines[i] + (word.yMin / RES) * SIZE))
/** the block sits centred on the origin, the way the Latin stack does */
const MID = (top + bottom) / 2

function typefaceFor(word: (typeof arabicWords)[number]) {
  return {
    familyName: arabicMetrics.familyName,
    resolution: RES,
    ascender: arabicMetrics.ascender,
    descender: arabicMetrics.descender,
    underlinePosition: arabicMetrics.underlinePosition,
    underlineThickness: arabicMetrics.underlineThickness,
    boundingBox: { xMin: 0, xMax: word.ha, yMin: word.yMin, yMax: word.yMax },
    glyphs: { W: { ha: word.ha, x_min: 0, x_max: word.ha, o: word.o } },
  }
}

const PLACED = arabicWords.map((word, i) => {
  const ink = ((word.yMax + word.yMin) / 2 / RES) * SIZE
  return {
    key: word.text,
    typeface: typefaceFor(word),
    width: widths[i],
    x: centres[i],
    // the pivot sits on the middle of the word's ink, the baseline follows it
    pivotY: baselines[i] + ink,
    baselineY: baselines[i],
    depth: i === 0 ? 0.09 : 0,
  }
})

export function arabicBlockSize() {
  return {
    width: Math.max(widths[0], widths[1] + GAP + widths[2]),
    height: top - bottom,
  }
}

export default function ArabicName({ ndc }: { ndc: Ndc }) {
  const lean = useMemo(() => leanMaterial(), [])

  const geometry = useMemo(() => {
    const loader = new FontLoader()
    const parts: Part[] = PLACED.map((word, i) => {
      const face = loader.parse(word.typeface as unknown as Parameters<FontLoader['parse']>[0])
      const g = new TextGeometry('W', {
        font: face,
        size: SIZE,
        depth: 0.17,
        curveSegments: 8,
        bevelEnabled: true,
        bevelThickness: 0.014,
        bevelSize: 0.009,
        bevelOffset: 0,
        bevelSegments: 2,
      })
      g.translate(-word.width / 2 + word.x, word.baselineY - MID, word.depth)
      return {
        geometry: g,
        pivot: new THREE.Vector3(word.x, word.pivotY - MID, word.depth),
        phase: i * 0.9,
        strength: 0.42,
      }
    })
    return mergeParts(parts)
  }, [])

  useLayoutEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => () => lean.material.dispose(), [lean])

  useFrame((state) => {
    lean.pointer.value.lerp(scratch.set(state.pointer.x, state.pointer.y), 0.14)
    lean.time.value = state.clock.elapsedTime
    lean.scale.value.set(ndc.x, ndc.y)
    lean.offset.value.set(0, ndc.y0)
  })

  return <mesh geometry={geometry} material={lean.material} />
}

const scratch = new THREE.Vector2()
