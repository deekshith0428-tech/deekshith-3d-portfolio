// Books and the graduation cap in Education
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { flight, smooth } from '../store.js'
import { assets } from './assets.js'
import { join } from './join.js'
import { BOOKS, place, at } from './path.js'

const PAINT = { cover0: '#1c1b1a', cover1: '#e5331c', cover2: '#f6f4ef', cover3: '#8f8b83', pages: '#ece8de', gold: '#cfcac0', cap: '#161616', tassel: '#e5331c', pencil: '#e5331c', wood: '#e7d3b4' }
export default function Books() {
  const g = useRef(), spin = useRef(), p = place[at.education], { size } = useThree(), b = BOOKS(size.width / size.height < 0.85)
  const model = useMemo(() => { const m = assets.books, M = {}, all = []; if (m.userData.done) return m; m.userData.done = true; m.traverse((o) => { if (o.isMesh) { all.push(o); const n = o.material.name; o.castShadow = o.receiveShadow = true; o.material = M[n] ??= new THREE.MeshStandardMaterial({ color: PAINT[n] || '#888', roughness: n === 'cap' ? 0.7 : 0.45, metalness: n === 'gold' ? 0.5 : 0 }) } }); join(m, all); return m }, [])
  useFrame(({ clock }) => { const d = flight.u - at.education; g.current.visible = d > -0.72 && d < 0.9; spin.current.rotation.y = -0.5 + d * 1.5 + flight.mx * 0.22 + Math.sin(clock.elapsedTime * 0.4) * 0.05; spin.current.position.y = (1 - smooth(-0.6, -0.08, d)) * -3 })
  return (
    <group ref={g} position={[b.x, b.y, p.z]}>
      <group ref={spin} scale={b.size}><primitive object={model} /></group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow><planeGeometry args={[40, 40]} /><shadowMaterial depthWrite={false} opacity={0.2} /></mesh>
    </group>
  )
}
