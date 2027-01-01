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
    const fill = Math.min(0.94, Math.max(0.46, 0.94 - (aspect - 0.45) * 0.42))
    // whichever binds first: the width the block wants, or the height it needs
    const width = Math.max(block.width / fill, (block.height / 0.66) * aspect)
    const height = width / aspect

    const nameY = Math.min(
      height * (aspect > 1 ? 0.2 : 0.14),
      height / 2 - block.height / 2 - 0.25,
    )
    const nameBottom = nameY - block.height / 2

    // the panels sit under the block, never over it, and take what room is left
    const gap = Math.min(height * 0.09, 0.4)
    const want = width * Math.min(0.86, 480 / Math.max(1, size.width))
    const room = nameBottom - gap - (-height / 2 + 0.45)
    const cardHeight = Math.max(1, Math.min(want / RATIO, room))

    return {
      width,
      height,
      radius: width / (2 * HALF * aspect),
      cardWidth: cardHeight * RATIO,
      cardY: nameBottom - gap - cardHeight / 2,
      nameY,
    }
  }, [aspect, copy.lines, locale, size.width])

  const cardLayout: CardLayout = useMemo(
    () => ({ width: view.cardWidth, y: view.cardY, spacing: view.cardWidth * 1.12 }),
    [view],
  )

  const list = useMemo(() => cards(locale), [locale])
  const name = useRef<THREE.Group | null>(null)

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const p = THREE.MathUtils.clamp(progress.current, 0, 1)
    const { camera, pointer } = state

    // A slow arc rather than a full revolution: the type has to stay legible.
    const theta = 0.2 * Math.sin(t * 0.115) + pointer.x * 0.09
    const phi = 0.055 * Math.sin(t * 0.081) + pointer.y * 0.035
    const radius = view.radius * (1 - 0.05 * p)

    camera.position.set(
      Math.sin(theta) * Math.cos(phi) * radius,
      Math.sin(phi) * radius,
      Math.cos(theta) * Math.cos(phi) * radius,
    )
    camera.lookAt(0, view.nameY * 0.35, 0)

    if (name.current) {
      name.current.position.set(
        0,
        THREE.MathUtils.damp(name.current.position.y, view.nameY + p * 0.45, 4, delta),
        THREE.MathUtils.damp(name.current.position.z, -0.9 - p * 1.5, 4, delta),
      )
      name.current.rotation.y = THREE.MathUtils.damp(name.current.rotation.y, -0.3 * p, 4, delta)
    }
  })

  return (
    <>
      <ambientLight intensity={0.62} />
      <directionalLight position={[4.5, 6, 8]} intensity={1.55} />
      <directionalLight position={[-6, -3.5, 2.5]} intensity={0.42} color="#cfc6b6" />
      <group ref={name} position={[0, view.nameY, -0.9]}>
        {locale === 'ar' ? <ArabicName /> : <Name copy={copy} />}
      </group>
      <Cards list={list} locale={locale} layout={cardLayout} progress={progress} />
    </>
  )
}
