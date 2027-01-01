import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/**
 * The name is one mesh, not one mesh per letter.
 *
 * Every letter's outline is baked into a single geometry at its place in the
 * block, and each vertex carries the letter's pivot and its phase. The lean is
 * then done in the vertex shader from the pointer, so a block of twenty letters
 * costs one draw call and no per-frame matrix work on the CPU. The letterforms
 * are still the face's own outlines: nothing here is redrawn.
 */

export type Part = {
  geometry: THREE.BufferGeometry
  /** the point the letter turns around, in block space */
  pivot: THREE.Vector3
  /** where the letter sits in the fan of idle motion */
  phase: number
  /** how far this letter leans: whole words lean less than single letters */
  strength: number
}

const attribute = (count: number, pivot: THREE.Vector3, phase: number, strength: number) => {
  const p = new Float32Array(count * 3)
  const a = new Float32Array(count * 2)
  for (let i = 0; i < count; i++) {
    p[i * 3] = pivot.x
    p[i * 3 + 1] = pivot.y
    p[i * 3 + 2] = pivot.z
    a[i * 2] = strength
    a[i * 2 + 1] = phase
  }
  return { p, a }
}

export function mergeParts(parts: Part[]): THREE.BufferGeometry {
  const list = parts.map(({ geometry, pivot, phase, strength }) => {
    const { p, a } = attribute(geometry.attributes.position.count, pivot, phase, strength)
    geometry.setAttribute('aPivot', new THREE.Float32BufferAttribute(p, 3))
    geometry.setAttribute('aAxis', new THREE.Float32BufferAttribute(a, 2))
    return geometry
  })
  const merged = mergeGeometries(list, false)
  list.forEach((geometry) => geometry.dispose())
  if (!merged) throw new Error('the name could not be merged')
  return merged
}

export type Lean = {
  material: THREE.MeshStandardMaterial
  pointer: { value: THREE.Vector2 }
  time: { value: number }
  /** block space to the screen: how a letter's own place becomes a lean */
  scale: { value: THREE.Vector2 }
  offset: { value: THREE.Vector2 }
}

export function leanMaterial(color = '#f2eee7'): Lean {
  const pointer = { value: new THREE.Vector2(0, 0) }
  const time = { value: 0 }
  const scale = { value: new THREE.Vector2(0.2, 0.2) }
  const offset = { value: new THREE.Vector2(0, 0) }

  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.44, metalness: 0.04 })

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uPointer = pointer
    shader.uniforms.uTime = time
    shader.uniforms.uScale = scale
    shader.uniforms.uOffset = offset

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
attribute vec3 aPivot;
attribute vec2 aAxis;
uniform vec2 uPointer;
uniform float uTime;
uniform vec2 uScale;
uniform vec2 uOffset;
vec3 p4lean(vec3 rel, vec2 axis) {
  vec2 at = (aPivot.xy + uOffset) * uScale;
  float dx = at.x - uPointer.x;
  float dy = at.y - uPointer.y;
  float ay = clamp(dx * 0.3, -0.3, 0.3) * axis.x + sin(uTime * 0.5 + axis.y) * 0.012;
  float ax = clamp(dy * 0.24, -0.24, 0.24) * axis.x;
  float cy = cos(ay);
  float sy = sin(ay);
  rel = vec3(cy * rel.x + sy * rel.z, rel.y, -sy * rel.x + cy * rel.z);
  float cx = cos(ax);
  float sx = sin(ax);
  rel = vec3(rel.x, cx * rel.y - sx * rel.z, sx * rel.y + cx * rel.z);
  return rel;
}`,
      )
      .replace(
        '#include <beginnormal_vertex>',
        /* glsl */ `#include <beginnormal_vertex>
  objectNormal = p4lean(objectNormal, aAxis);`,
      )
      .replace(
        '#include <begin_vertex>',
        /* glsl */ `#include <begin_vertex>
  transformed = aPivot + p4lean(transformed - aPivot, aAxis);`,
      )
  }

  return { material, pointer, time, scale, offset }
}
