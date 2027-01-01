import { useMemo, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Every pivot leans away from the pointer: the pivot's own centre is projected
 * to the screen and compared with the pointer, so the lean is true screen space
 * whatever the camera is doing. Damped with a per-pivot rate, so the fan travels
 * across the block instead of moving as one slab.
 */
export function useLean(
  pivots: RefObject<(THREE.Group | null)[]>,
  stagger = 1.4,
  strength = 1,
) {
  const probe = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, delta) => {
    const { camera, pointer } = state
    const t = state.clock.elapsedTime
    const list = pivots.current
    if (!list) return

    for (let i = 0; i < list.length; i++) {
      const pivot = list[i]
      if (!pivot) continue
      pivot.getWorldPosition(probe)
      probe.project(camera)
      const dx = probe.x - pointer.x
      const dy = probe.y - pointer.y
      const leanY = THREE.MathUtils.clamp(dx * 0.3, -0.3, 0.3) * strength
      const leanX = THREE.MathUtils.clamp(dy * 0.24, -0.24, 0.24) * strength
      const leanZ = -dx * 0.035 * strength
      const idle = Math.sin(t * 0.5 + i * 0.7) * 0.012
      const rate = 5.5 + (i % 4) * stagger
      pivot.rotation.y = THREE.MathUtils.damp(pivot.rotation.y, leanY + idle, rate, delta)
      pivot.rotation.x = THREE.MathUtils.damp(pivot.rotation.x, leanX, rate, delta)
      pivot.rotation.z = THREE.MathUtils.damp(pivot.rotation.z, leanZ, rate * 0.7, delta)
    }
  })
}
