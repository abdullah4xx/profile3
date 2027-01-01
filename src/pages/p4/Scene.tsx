import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import Name, { blockSize } from './Name'
import ArabicName, { arabicBlockSize } from './ArabicName'
import Cards, { type CardLayout } from './Cards'
import { cards, type Copy } from './copy'
import type { Locale } from '../../lib/router'

const FOV = 42
const HALF = Math.tan((FOV * Math.PI) / 360)
/** the type sits this far behind the origin; the panels this far in front of it */
const NAME_Z = -0.9
/** where a focused panel ends up in world space: the row's depth plus its own lift */
const CARD_Z = -0.35
/** panel texture: 360 x 232 design pixels */
const RATIO = 360 / 232

export default function Scene({
  copy,
  locale,
  progress,
}: {
  copy: Copy
  locale: Locale
  progress: { current: number }
}) {
  const { size } = useThree()
  const aspect = size.width / Math.max(1, size.height)

  /**
   * Framing. The name fills most of the width on a phone and settles to about
   * three fifths on a wide screen, where the eye needs the margins. Everything
   * else is placed against the frame the camera then gets, so the composition
   * holds at any width.
   */
  const view = useMemo(() => {
    const block = locale === 'ar' ? arabicBlockSize() : blockSize(copy.lines)
    const wide = aspect > 1

    // How much of the viewport the type may take, measured at its own depth:
    // a wide screen wants a deliberate half, a phone wants nearly all of it.
    const fill = wide ? Math.min(0.58, 0.46 + (aspect - 1) * 0.05) : 0.8
    const cap = wide ? 0.46 : 0.5
    // Camera distance to the block's plane that satisfies both, in world units.
    const dist = Math.max(block.width / (2 * fill * HALF * aspect), block.height / (2 * cap * HALF))

    const radius = dist + NAME_Z
    const nameH = 2 * HALF * dist // visible height at the block's plane
    const frameH = 2 * HALF * radius // and at z = 0, where the rest is placed
    const frameW = frameH * aspect

    // The composition is laid out in fractions of the screen and centred as a
    // whole: the camera looks at the origin, so a point at plane distance d and
    // fraction f sits at y = (0.5 - f) * 2 * HALF * d. Nothing drifts with width.
    const cardDist = radius - CARD_Z
    const cardH = 2 * HALF * cardDist
    const blockF = block.height / nameH
    const gapF = 0.1
    const cardMax = Math.max(0.12, Math.min(0.34, 0.9 - blockF - gapF))
    const cardHeight = Math.min(cardMax * cardH, ((wide ? 0.46 : 0.84) * cardH * aspect) / RATIO)
    const cardF = cardHeight / cardH

    const totalF = blockF + gapF + cardF
    const topF = Math.max(0.09, (1 - totalF) / 2)
    const nameF = topF + blockF / 2
    const panelF = topF + blockF + gapF + cardF / 2

    const nameY = (0.5 - nameF) * 2 * HALF * dist
    const cardY = (0.5 - panelF) * 2 * HALF * cardDist
    const cardWidth = cardHeight * RATIO
    const cardFrameW = cardH * aspect

    return {
      width: frameW,
      height: frameH,
      radius,
      cardWidth,
      cardY,
      nameY,
      lookY: 0,
      ndc: { x: 1 / (HALF * aspect * dist), y: 1 / (HALF * dist), y0: nameY },
      // on a phone the row dissolves from one panel to the next instead of sliding
      // a half panel through the edge; on a wide screen it stays a strip
      spacing: wide ? cardWidth * 1.12 : ((cardFrameW + cardWidth) / 2) * 1.04,
      spread: wide ? 1 : 0.4,
    }
  }, [aspect, copy.lines, locale, size.width])

  const cardLayout: CardLayout = useMemo(
    () => ({ width: view.cardWidth, y: view.cardY, spacing: view.spacing, spread: view.spread }),
    [view],
  )

  const list = useMemo(() => cards(locale), [locale])
  const name = useRef<THREE.Group | null>(null)

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const p = THREE.MathUtils.clamp(progress.current, 0, 1)
    const { camera, pointer } = state

    // A slow arc rather than a full revolution: the type has to stay legible.
    const theta = 0.15 * Math.sin(t * 0.115) + pointer.x * 0.08
    const phi = 0.02 * Math.sin(t * 0.081) + pointer.y * 0.022
    const radius = view.radius * (1 - 0.02 * p)

    camera.position.set(
      Math.sin(theta) * Math.cos(phi) * radius,
      Math.sin(phi) * radius,
      Math.cos(theta) * Math.cos(phi) * radius,
    )
    camera.lookAt(0, view.lookY, 0)

    if (name.current) {
      name.current.position.set(
        0,
        THREE.MathUtils.damp(name.current.position.y, view.nameY + p * 0.45, 4, delta),
        THREE.MathUtils.damp(name.current.position.z, NAME_Z - p * 1.5, 4, delta),
      )
      name.current.rotation.y = THREE.MathUtils.damp(name.current.rotation.y, -0.16 * p, 4, delta)
    }
  })

  return (
    <>
      <ambientLight intensity={0.62} />
      <directionalLight position={[4.5, 6, 8]} intensity={1.55} />
      <directionalLight position={[-6, -3.5, 2.5]} intensity={0.42} color="#cfc6b6" />
      <group ref={name} position={[0, view.nameY, NAME_Z]}>
        {locale === 'ar' ? <ArabicName ndc={view.ndc} /> : <Name copy={copy} ndc={view.ndc} />}
      </group>
      <Cards list={list} locale={locale} layout={cardLayout} progress={progress} />
    </>
  )
}
