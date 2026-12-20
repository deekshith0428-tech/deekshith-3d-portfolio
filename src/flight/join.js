// Joins many small parts that have the same colour into one part.
// The picture stays exactly the same, but the graphics chip has much less to do.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export function join(model, meshes, material) {
  model.updateMatrixWorld(true); const back = model.matrixWorld.clone().invert(), groups = new Map()
  for (const m of meshes) {
    const key = material || m.material, g = new THREE.BufferGeometry(); g.setAttribute('position', m.geometry.attributes.position.clone()); g.setAttribute('normal', m.geometry.attributes.normal.clone()); g.setIndex(m.geometry.index.clone())
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(back, m.matrixWorld)); if (!groups.has(key)) groups.set(key, []); groups.get(key).push(g); m.removeFromParent()
  }
  return [...groups].map(([mat, list]) => { const m = new THREE.Mesh(mergeGeometries(list), mat); m.castShadow = m.receiveShadow = true; model.add(m); return m })
}
