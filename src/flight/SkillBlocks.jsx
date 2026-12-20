// 16 blocks. The front side shows the AI skills, the back side the software skills.
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { skills } from '../content/skills.js'
import { flight, gentle, get, set, smooth, lerp } from '../store.js'
import { place, ahead, at } from './path.js'

const W = 2.46, H = 1.2, D = 0.62, LOOKS = { 3: ['#060606', '#ffffff'], 2: ['#ffffff', '#141414'], 1: ['#bdb9af', '#141414'] }
function label(text) {
  const c = document.createElement('canvas'); c.width = 768; c.height = 374; const g = c.getContext('2d'), words = text.split(' '), lines = text.length > 10 && words.length > 1 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [text]
  let px = lines.length > 1 ? 112 : 132; do { g.font = `700 ${px}px Body`; px -= 4 } while (Math.max(...lines.map((l) => g.measureText(l).width)) > 660)
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, 384, 187 + (i - (lines.length - 1) / 2) * px * 1.12 + 6)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}
const ON_TOP = { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -40 } // the text always stays on top of its block, so it never flickers
const geo = new RoundedBoxGeometry(W, H, D, 4, 0.11), face = new THREE.PlaneGeometry(W * 0.96, H * 0.96), col = new THREE.Color()
function Block({ i, x, y }) {
  const g = useRef(), st = useRef({ flip: 0, lift: 0, hover: 0 }), A = skills.ai.list[i], B = skills.sde.list[i]
  const m = useMemo(() => ({ body: new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.62 }), a: new THREE.MeshBasicMaterial({ map: A && label(A.n), ...ON_TOP }), b: new THREE.MeshBasicMaterial({ map: B && label(B.n), ...ON_TOP }) }), [A, B])
  const dx = x || 0.4, dy = y || 0.3, len = Math.hypot(dx, dy), ph = i * 1.7
  useFrame(({ clock }, dt) => {
    const u = flight.u - at.skills, s = st.current, { group, skill, stop } = get(), k = 1 - Math.exp(-dt * 7), on = skill === i && stop === at.skills, goal = group === 'ai' ? 0 : Math.PI
    s.flip += (goal - s.flip) * (1 - Math.exp(-dt * Math.max(3, 8 - (i % 4) * 0.9 - Math.floor(i / 4) * 0.7))); s.lift += ((on ? 0.75 : s.hover * 0.4) - s.lift) * k
    const part = u < 0 ? 0 : 1 - smooth(2, 12, ahead(at.skills)), far = 1 - gentle(-0.66, -0.08, u), t = clock.elapsedTime; g.current.scale.setScalar(Math.max(0.001, gentle(-0.8 + (i % 5) * 0.02, -0.5 + (i % 5) * 0.02, u)))
    g.current.position.set(x + (dx / len) * part * (3.6 + (i % 3)) + dx * far * 1.5, y + (dy / len) * part * 3 + dy * far * 1.1 + Math.sin(t * 0.9 + ph) * 0.035, s.lift - part * (i % 4) * 0.9 - far * (3 + (i % 5) * 2.2))
    g.current.rotation.set((dy > 0 ? -1 : 1) * part * 0.9 + Math.sin(t * 0.6 + ph) * 0.012, s.flip + (dx > 0 ? 1 : -1) * part * 0.7, part * 0.5 * (i % 2 ? 1 : -1))
    const now = s.flip < Math.PI / 2 ? A : B, lv = now?.level || 1, [bg, fg] = on ? ['#b51b08', '#ffffff'] : LOOKS[lv]; m.body.envMapIntensity += ((on ? 0.3 : lv === 3 ? 0.08 : 1) - m.body.envMapIntensity) * k; m.body.color.lerp(col.set(bg), k * 1.4); m.a.color.lerp(col.set(fg), k * 1.6); m.b.color.copy(m.a.color)
  })
  const over = (v) => (e) => { e.stopPropagation(); const ok = v && Math.abs(flight.u - at.skills) < 0.3; st.current.hover = ok ? 1 : 0; document.body.style.cursor = ok ? 'pointer' : '' }
  return (
    <group ref={g} onPointerOver={over(1)} onPointerOut={over(0)} onClick={(e) => { e.stopPropagation(); if (Math.abs(flight.u - at.skills) < 0.3) set({ skill: i }) }}>
      <mesh geometry={geo} material={m.body} castShadow receiveShadow />
      {A && <mesh geometry={face} material={m.a} position={[0, 0, D / 2 + 0.004]} raycast={() => null} />}
      {B && <mesh geometry={face} material={m.b} position={[0, 0, -D / 2 - 0.004]} rotation={[0, Math.PI, 0]} raycast={() => null} />}
    </group>
  )
}
export default function SkillBlocks() {
  const ref = useRef(), { size } = useThree(), phone = size.width / size.height < 0.85, cols = 4
  useFrame(() => { const d = flight.u - at.skills; ref.current.visible = d > -0.8 && d < 0.72 })
  return (
    <group ref={ref} position={[phone ? 0 : 2.95, 0.1, place[at.skills].z]}>
      {Array.from({ length: 16 }, (_, i) => <Block key={i} i={i} x={((i % cols) - 1.5) * (W + 0.16)} y={(1.5 - Math.floor(i / cols)) * (H + 0.16)} />)}
      <mesh position={[0, -0.7, phone ? -1 : -1.5]} receiveShadow><planeGeometry args={[26, 16]} /><shadowMaterial depthWrite={false} opacity={lerp(0.1, 0.16, 1)} /></mesh>
    </group>
  )
}
