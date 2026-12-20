// The lines that rush past. They get longer when you fly faster.
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { flight, clamp, smooth } from '../store.js'
import { pace, route } from './path.js'
import { tint } from './tint.js'
import { ZONE, findZone, zone } from './zone.js'

const COUNT = 1500
export default function SpeedLines() {
  const ref = useRef()
  const { geo, mat, place } = useMemo(() => {
    const rnd = ((s) => () => ((s = (s * 16807) % 2147483647) / 2147483647))(11), path = route(), geo = new THREE.BoxGeometry(1, 1, 1), kind = new Float32Array(COUNT), place = [], d = new THREE.Object3D(), a = new THREE.Vector3(), b = new THREE.Vector3()
    const pos = (t, v) => { if (t < 0) return v.set(0, 0, 9 - t * 46); const p = path.even(t); return v.set(p[0], p[1], p[2]) }
    for (let i = 0; i < COUNT; i++) {
      const t = i < COUNT * 0.12 ? -rnd() : rnd(), r = 3.9 + Math.pow(rnd(), 1.4) * 15, an = rnd() * 6.283, L = 1.6 + rnd() * 7.5, w = 0.012 + rnd() * 0.034
      pos(t, a); pos(Math.min(1, t + 0.004), b); d.position.copy(a); b.z -= 0.9; d.lookAt(b); d.updateMatrix(); d.translateX(Math.cos(an) * r); d.translateY(Math.sin(an) * r * 0.82); d.scale.set(w, w, -L); d.updateMatrix(); place.push(d.matrix.clone()); kind[i] = i % 3 ? 0 : 1
    }
    geo.setAttribute('kind', new THREE.InstancedBufferAttribute(kind, 1))
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: 2, uniforms: { a: { value: tint.line }, b: { value: tint.grey }, grow: { value: 1 }, o: { value: 1 }, zone: { value: zone } },
      vertexShader: `attribute float kind; uniform float grow; varying float t, k, d; varying vec4 at; void main(){ vec3 p = position; t = position.z + .5; p.z = (position.z - .5) * grow; vec4 m = modelViewMatrix * instanceMatrix * vec4(p, 1.); d = -m.z; k = kind; at = gl_Position = projectionMatrix * m; }`,
      fragmentShader: `${ZONE.head} uniform vec3 a, b; uniform float o; varying float t, k, d; void main(){ float q = ${ZONE.alpha} * o * pow(t, 1.3) * smoothstep(.2, 3., d) * (1. - smoothstep(26., 62., d)); gl_FragColor = vec4(mix(b, a, k), q * mix(.75, .95, k));
#include <colorspace_fragment>
      }`,
    })
    return { geo, mat, place }
  }, [])
  // lines show only while you fly. They are gone before any text appears, so the background stays clean
  useFrame(({ camera }) => { findZone(camera); mat.uniforms.o.value += ((flight.intro < 1 ? 1 - smooth(0.55, 0.78, flight.intro) : smooth(0.7, 0.95, pace(flight.u))) - mat.uniforms.o.value) * 0.2; mat.uniforms.grow.value += (1 + clamp(0, 5, Math.abs(flight.v) * 120) - mat.uniforms.grow.value) * 0.05 })
  return <instancedMesh ref={(m) => { if (m && !m.userData.done) { place.forEach((x, i) => m.setMatrixAt(i, x)); m.instanceMatrix.needsUpdate = true; m.userData.done = true } ref.current = m }} args={[geo, mat, COUNT]} frustumCulled={false} raycast={() => null} />
}
