import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { Locale } from '../../lib/router'
import type { WorkCard } from './copy'

const W = 360
const H = 232
const SS = 2.8
const RATIO = W / H

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lead: number, rows: number) {
  const words = text.split(/\s+/)
  let line = ''
  let top = y
  let used = 0
  for (const word of words) {
    const next = line ? `${line} ${word}` : word
    if (ctx.measureText(next).width > max && line) {
      ctx.fillText(line, x, top)
      used++
      if (used === rows) return
      line = word
      top += lead
    } else {
      line = next
    }
  }
  if (line) ctx.fillText(line, x, top)
}

function draw(card: WorkCard, locale: Locale): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = W * SS
  canvas.height = H * SS
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('no 2d context')
  ctx.scale(SS, SS)

  const rtl = locale === 'ar'
  const pad = 24
  const left = pad
  const right = W - pad

  ctx.fillStyle = '#0c0c0e'
  ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = 'rgba(242, 238, 231, 0.22)'
  ctx.lineWidth = 1
  ctx.strokeRect(0.5, 0.5, W - 1, H - 1)

  ctx.textBaseline = 'alphabetic'

  ctx.font = '500 11px "JetBrains Mono", monospace'
  ctx.fillStyle = '#ff4a1c'
  ctx.direction = rtl ? 'rtl' : 'ltr'
  ctx.textAlign = rtl ? 'right' : 'left'
  ctx.fillText(card.index, rtl ? right : left, 33)

  // The project names are Latin whatever the page language, so they stay LTR.
  ctx.direction = 'ltr'
  ctx.textAlign = rtl ? 'right' : 'left'
  ctx.font = '400 38px "Instrument Serif", serif'
  ctx.fillStyle = '#f2eee7'
  ctx.fillText(card.name, rtl ? right : left, 88)

  ctx.direction = rtl ? 'rtl' : 'ltr'
  ctx.textAlign = rtl ? 'right' : 'left'
  ctx.font = rtl ? '400 16px "Noto Naskh Arabic", serif' : '400 14.5px "Inter Tight", sans-serif'
  ctx.fillStyle = '#a8a39a'
  wrap(ctx, card.line, rtl ? right : left, 118, right - left, rtl ? 26 : 21, 2)

  ctx.beginPath()
  ctx.strokeStyle = 'rgba(242, 238, 231, 0.13)'
  ctx.moveTo(pad, H - 52)
  ctx.lineTo(W - pad, H - 52)
  ctx.stroke()

  ctx.direction = rtl ? 'rtl' : 'ltr'
  ctx.textAlign = rtl ? 'right' : 'left'
  ctx.font = rtl ? '400 12px "Noto Naskh Arabic", serif' : '500 10px "JetBrains Mono", monospace'
  ctx.fillStyle = '#6e6a63'
  ctx.fillText(card.meta, rtl ? right : left, H - 26)

  ctx.direction = 'ltr'
  ctx.textAlign = rtl ? 'left' : 'right'
  ctx.font = '400 15px "Inter Tight", sans-serif'
  ctx.fillStyle = '#f2eee7'
  ctx.fillText(rtl ? '\u2196' : '\u2197', rtl ? left : right, H - 26)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

function useTextures(list: WorkCard[], locale: Locale) {
  const [textures, setTextures] = useState<THREE.CanvasTexture[] | null>(null)

  useEffect(() => {
    let gone = false
    const faces = [
      '400 38px "Instrument Serif"',
      '400 14.5px "Inter Tight"',
      '500 11px "JetBrains Mono"',
      '400 16px "Noto Naskh Arabic"',
    ]
    Promise.all(faces.map((face) => document.fonts.load(face).catch(() => undefined)))
      .then(() => (gone ? null : document.fonts.ready))
      .then(() => {
        if (gone) return
        setTextures(list.map((card) => draw(card, locale)))
      })
      .catch(() => undefined)
    return () => {
      gone = true
    }
  }, [list, locale])

  useLayoutEffect(() => {
    if (!textures) return
    return () => textures.forEach((texture) => texture.dispose())
  }, [textures])

  return textures
}

export type CardLayout = {
  width: number
  y: number
  spacing: number
  /** how far the row travels between panels: a strip on wide screens, a dissolve on phones */
  spread: number
}

export default function Cards({
  list,
  locale,
  layout,
  progress,
}: {
  list: WorkCard[]
  locale: Locale
  layout: CardLayout
  progress: { current: number }
}) {
  const textures = useTextures(list, locale)
  const invalidate = useThree((state) => state.invalidate)
  const meshes = useRef<(THREE.Mesh | null)[]>([])
  const row = useRef<THREE.Group | null>(null)
  const tilt = useMemo(() => new THREE.Quaternion(), [])
  const euler = useMemo(() => new THREE.Euler(), [])

  const geometry = useMemo(() => new THREE.PlaneGeometry(1, 1 / RATIO), [])
  useLayoutEffect(() => () => geometry.dispose(), [geometry])

  const materials = useMemo(() => {
    if (!textures) return []
    return textures.map(
      (map) =>
        new THREE.MeshBasicMaterial({ map, toneMapped: false, transparent: true }),
    )
  }, [textures])

  useLayoutEffect(() => {
    if (!materials.length) return
    // reduced motion runs a single frame: the panels arrive after it
    invalidate()
    return () => materials.forEach((material) => material.dispose())
  }, [materials, invalidate])

  useFrame((state, delta) => {
    if (!row.current) return
    const t = state.clock.elapsedTime
    const count = list.length
    // hold each panel, then move quickly to the next one
    const raw = THREE.MathUtils.clamp(progress.current, 0, 1) * (count - 1)
    const slot = Math.floor(raw)
    const step = Math.min(1, Math.max(0, (raw - slot - 0.28) / 0.44))
    const travel = slot + step * step * (3 - 2 * step)
    const { camera, pointer } = state
    // the row reads in the page's own direction: in Arabic the next panel is to the left
    const dir = locale === 'ar' ? -1 : 1

    row.current.position.z = -0.9 - travel * 0.06

    for (let i = 0; i < count; i++) {
      const mesh = meshes.current[i]
      if (!mesh) continue
      const d = i - travel
      const away = Math.abs(d)
      const focus = Math.max(0, 1 - away)
      mesh.visible = away < 1.45
      mesh.position.x = dir * d * layout.spacing * layout.spread
      mesh.position.y = layout.y + Math.sin(t * 0.55 + i * 1.3) * 0.035
      mesh.position.z = focus * 0.55 - away * 0.55 + Math.sin(t * 0.42 + i * 2.1) * 0.03
      mesh.scale.setScalar(layout.width * (0.9 + 0.1 * focus))

      euler.set(pointer.y * 0.03, pointer.x * 0.045 + (i % 2 ? 0.07 : -0.07) * dir, 0)
      tilt.setFromEuler(euler)
      mesh.quaternion.copy(camera.quaternion).multiply(tilt)

      const material = mesh.material as THREE.MeshBasicMaterial
      const shade = 0.26 + 0.74 * focus
      material.color.setScalar(THREE.MathUtils.damp(material.color.r, shade, 6, delta))
      // a panel on its way out is gone before it can be seen cut by the edge
      const see = THREE.MathUtils.clamp(1 - away * 1.15, 0, 1)
      material.opacity = layout.spread < 1 ? see : 1
    }
  })

  if (!textures) return null

  return (
    <group ref={row}>
      {list.map((card, i) => (
        <mesh
          key={card.key}
          ref={(el) => {
            meshes.current[i] = el
          }}
          geometry={geometry}
          material={materials[i]}
          onPointerUp={() => window.open(card.href, '_blank', 'noopener,noreferrer')}
          onPointerOver={() => {
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            document.body.style.cursor = ''
          }}
        />
      ))}
    </group>
  )
}
