// Five little red bugs. Click one to fix it. Fix all five and a secret opens.
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { projects } from '../content/projects.js'
import { flight, clamp, gentle, smooth, useSite, get } from '../store.js'
import { at, FIRST_PROJECT } from './path.js'
import { freePlace } from './freePlace.js'
import { fixBug } from '../ui/actions.js'

// the topics with a bug. Where it walks there: see freePlace.js
const TOPICS = [at.about, at.skills, FIRST_PROJECT + 1, FIRST_PROJECT + Math.min(5, projects.length) - 1, at.education]
const shell = new THREE.SphereGeometry(1, 24, 16), leg = new THREE.CapsuleGeometry(0.05, 0.5, 3, 6)

// A bug walks slowly round its free place. It stops now and then, and it always looks where it goes
function stroll(w, position, time, dt) {
  const { x, y, rx, ry, size, put } = w.free, go = flight.calm ? 0 : smooth(-0.9, -0.6, Math.sin(time * 0.55)), c = Math.cos(w.a), s = Math.sin(w.a), q = (rx * s) ** 2 + (ry * c) ** 2
  w.a += Math.min((size * 0.5) / Math.sqrt(q), (2.2 * q) / (rx * ry)) * go * dt; w.step += go * dt * 11 // half its length in a second, and slower in a narrow bend
  put(position, x + rx * c, y + ry * s); return Math.atan2(-ry * c, -rx * s) - Math.PI / 2 + Math.sin(w.step * 0.5) * 0.06
}
function Bug({ id, stop }) {
  const g = useRef(), legs = useRef([]), state = useRef(1), walk = useRef({ a: 4 + id * 1.7, step: 0 }), fixed = useSite((s) => s.fixed.includes(id)), { size } = useThree(), phone = size.width / size.height < 0.85
  const M = useMemo(() => ({ red: new THREE.MeshStandardMaterial({ color: '#e5331c', roughness: 0.28 }), ink: new THREE.MeshStandardMaterial({ color: '#161616', roughness: 0.4 }) }), [])
  useFrame(({ clock, camera }, dt) => {
    const d = flight.u - stop, w = walk.current
    if (w.size !== size && get().phase === 'ready' && (Math.abs(flight.v) < 0.0001 || Math.abs(d) < 0.35)) { w.free = freePlace(stop, size.width, size.height, phone); if (w.free) w.size = size } // look for the free place while the camera stands still
    state.current += ((fixed ? 0 : 1) - state.current) * Math.min(1, dt * 7); g.current.visible = Math.abs(d) < 0.3 && state.current > 0.02 && !!w.free; if (!g.current.visible) return
    const s = w.free.scale * (stop === at.about ? smooth(0.75, 1, flight.lid) : 1) * Math.max(0.001, gentle(-0.3, -0.06, d) * (1 - gentle(0.04, 0.2, d))) * (1 - smooth(0, 0.35, flight.open)) * state.current * (fixed ? 1 + (1 - state.current) * 1.5 : 1), look = stroll(w, g.current.position, clock.elapsedTime + id * 3, clamp(0, 0.05, dt))
    g.current.quaternion.copy(camera.quaternion); g.current.rotateZ(look + (fixed ? (1 - state.current) * 8 : 0)); g.current.scale.setScalar(s); legs.current.forEach((l, i) => l && (l.rotation.z = (i % 2 ? -1 : 1) * (1.15 + Math.sin(w.step + i * 2) * 0.25)))
  })
  const ok = () => get().phase === 'ready' && Math.abs(flight.u - stop) < 0.35
  return (
    <group ref={g} name="bug" onClick={(e) => { e.stopPropagation(); if (ok()) fixBug(id) }} onPointerOver={(e) => { e.stopPropagation(); if (ok()) document.body.style.cursor = 'pointer' }} onPointerOut={() => (document.body.style.cursor = '')}>
      <mesh visible={false} scale={2.4} geometry={shell} />
      <mesh geometry={shell} material={M.red} scale={[0.82, 1.1, 0.5]} /><mesh geometry={shell} material={M.ink} scale={[0.5, 0.42, 0.38]} position={[0, 1.12, 0]} /><mesh material={M.ink} position={[0, 0, 0.34]}><boxGeometry args={[0.07, 2, 0.34]} /></mesh>
      {[[-0.36, 0.4], [0.36, 0.4], [-0.4, -0.35], [0.4, -0.35]].map(([x, y], i) => <mesh key={i} geometry={shell} material={M.ink} scale={[0.15, 0.15, 0.08]} position={[x, y, 0.43]} />)}
      {[0, 1, 2, 3, 4, 5].map((i) => <group key={i} ref={(e) => (legs.current[i] = e)} position={[(i % 2 ? 1 : -1) * 0.72, 0.55 - Math.floor(i / 2) * 0.55, 0]}><mesh geometry={leg} material={M.ink} position={[0, 0.3, 0]} /></group>)}
    </group>
  )
}
export default function Bugs() { return TOPICS.map((stop, i) => <Bug key={i} id={i} stop={stop} />) }
