import { useLayoutEffect, useMemo, useRef } from 'react'
import { Text3D } from '@react-three/drei'
import * as THREE from 'three'
import { arabicMetrics, arabicWords } from './arabic'
import { useLean } from './lean'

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

export default function ArabicName() {
  const pivots = useRef<(THREE.Group | null)[]>([])

  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#f2eee7', roughness: 0.44, metalness: 0.04 }),
    [],
  )
  useLayoutEffect(() => () => material.dispose(), [material])

  // a word is a heavy thing: the lean is a nudge, not a swing
  useLean(pivots, 1.8, 0.42)

  return (
    <group position={[0, -MID, 0]}>
      {PLACED.map((word, i) => (
        <group key={word.key} position={[word.x, word.pivotY, word.depth]}>
          <group ref={(el) => { pivots.current[i] = el }}>
            <Text3D
              font={word.typeface as unknown as Parameters<typeof Text3D>[0]['font']}
              size={SIZE}
              height={0.17}
              curveSegments={8}
              bevelEnabled
              bevelThickness={0.014}
              bevelSize={0.009}
              bevelOffset={0}
              bevelSegments={2}
              material={material}
              position={[-word.width / 2, word.baselineY - word.pivotY, 0]}
            >
              W
            </Text3D>
          </group>
        </group>
      ))}
    </group>
  )
}
