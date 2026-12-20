// The LeetCode picture on the right side. Choose a look in src/content/coding.js
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { coding as c, total, days } from '../content/coding.js'
import { profile } from '../content/profile.js'
import { flight, smooth, clamp } from '../store.js'
import { place, ahead, at } from './path.js'
import { tint } from './tint.js'
import TileScreen from './TileScreen.jsx'

const n = (x) => x.toLocaleString('en'), PI = Math.PI
const KIND = [['easy', 'Easy', '#f7f5f0'], ['medium', 'Medium', '#121111'], ['hard', 'Hard', '#dd2f18']]
const shiny = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, envMapIntensity: color === '#121111' ? 0.15 : color === '#dd2f18' ? 0.45 : 1, ...o })
// text drawn on a flat sheet. h = height of the letters in the 3D world
function useText(lines, h, font = 'Body', weight = 700, align = 'center') {
  return useMemo(() => {
    const px = 150, g = document.createElement('canvas').getContext('2d'); g.font = `${weight} ${px}px ${font}`; const L = [].concat(lines), w = Math.max(...L.map((l) => g.measureText(l).width)) + 24, cv = g.canvas, lh = px * (font === 'Display' ? 0.86 : 1.16); cv.width = w; cv.height = lh * L.length + px * 0.26
    g.font = `${weight} ${px}px ${font}`; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; g.textAlign = align; L.forEach((l, i) => g.fillText(l, align === 'center' ? w / 2 : align === 'left' ? 12 : w - 12, px * 0.86 + i * lh)); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { t, w: (w / px) * h, h: (cv.height / px) * h }
  }, [String(lines), h, font, weight, align])
}
function Text({ children, h = 0.5, font, weight, color, align = 'center', position = [0, 0, 0], fade }) {
  const x = useText(children, h, font, weight, align), m = useRef(); useFrame(() => { if (!color) m.current.color.copy(tint.ink); m.current.opacity = fade ? fade() : 1 })
  return <mesh position={[position[0] + (align === 'left' ? x.w / 2 : align === 'right' ? -x.w / 2 : 0), position[1], position[2]]} raycast={() => null}><planeGeometry args={[x.w, x.h]} /><meshBasicMaterial ref={m} map={x.t} color={color || '#000'} transparent depthWrite={false} /></mesh>
}
// part of a thick flat ring, clockwise from the top
function slice(r0, r1, a0, a1, depth) { const s = new THREE.Shape(), q = (a) => PI / 2 - a; s.absarc(0, 0, r1, q(a0), q(a1), true); s.absarc(0, 0, r0, q(a1), q(a0), false); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 72 }) }
// a round tube along a circle, clockwise from the top
class Arc extends THREE.Curve { constructor(r, a) { super(); this.r = r; this.a = a } getPoint(t, v = new THREE.Vector3()) { const q = PI / 2 - t * this.a; return v.set(Math.cos(q) * this.r, Math.sin(q) * this.r, 0) } }
const late = () => smooth(-0.16, -0.06, flight.u - at.coding) * middle()
const middle = () => 1 - smooth(0.06, 0.2, flight.u - at.coding), grow = () => smooth(-0.62, -0.06, flight.u - at.coding)

// 1. One ring, cut into easy, medium and hard
function OneRing() {
  const parts = useMemo(() => { let a = 0.04; return KIND.map(([k, t, col], i) => { const share = c.solved[k] / total, w = share * (PI * 2 - 0.24), g = slice(2.55, 3.75 + i * 0.16, a, a + w, 0.75 + i * 0.28), mid = a + w / 2; a += w + 0.08; return { g, m: shiny(col), t, v: c.solved[k], mid, col } }) }, []), g = useRef(); useFrame(() => { const k = grow(); g.current.rotation.z = (1 - k) * 2.4; g.current.scale.setScalar(0.6 + 0.4 * k) })
  return <><group ref={g}>{parts.map((p) => <mesh key={p.t} geometry={p.g} material={p.m} castShadow receiveShadow raycast={() => null} />)}</group>
    {parts.map((p, i) => { const r = 3.16 + i * 0.08, fg = i ? '#ffffff' : '#141414'; return <group key={p.t} position={[Math.sin(p.mid) * r, Math.cos(p.mid) * r, 0.9 + i * 0.28]}><Text h={0.72} color={fg} font="Display" weight={900} position={[0, 0.17, 0]} fade={late}>{String(p.v)}</Text><Text h={0.27} color={fg} position={[0, -0.36, 0]} fade={late}>{p.t}</Text></group> })}
    <Text h={2.2} font="Display" weight={900} position={[0, 0.42, 0.3]} fade={middle}>{n(total)}</Text><Text h={0.46} position={[0, -0.82, 0.3]} fade={middle}>solved</Text><Text h={0.36} weight={600} position={[0, -1.42, 0.3]} fade={middle}>{`Rank ${n(c.rank)}`}</Text></>
}
// 2. Three rings, each one shows how much of the goal is completed
function ThreeRings() {
  const R = useMemo(() => [['easy', 'Easy', '#121111', 3.75], ['medium', 'Medium', '#dd2f18', 2.95], ['hard', 'Hard', '#8f8b83', 2.15]].map(([k, t, col, r]) => { const f = Math.min(0.985, c.solved[k] / c.goal[k]), a = f * PI * 2; return { k, t, col, r, f, a, tube: new THREE.TubeGeometry(new Arc(r, a), 180, 0.31, 20), track: new THREE.TorusGeometry(r, 0.24, 18, 160), m: shiny(col) } }), []), back = useMemo(() => shiny('#dcd9d1'), []), refs = useRef([]), caps = useRef([])
  useFrame(() => { const k = grow(); R.forEach((q, i) => { q.tube.setDrawRange(0, Math.floor(180 * k) * 20 * 6); const e = PI / 2 - q.a * (Math.floor(180 * k) / 180); caps.current[i]?.position.set(Math.cos(e) * q.r, Math.sin(e) * q.r, 0) }) })
  return <group position={[-1.5, 0, 0]}>{R.map((q, i) => <group key={q.k}><mesh geometry={q.track} material={back} receiveShadow raycast={() => null} /><mesh ref={(e) => (refs.current[i] = e)} geometry={q.tube} material={q.m} castShadow raycast={() => null} /><mesh position={[0, q.r, 0]} material={q.m} raycast={() => null}><sphereGeometry args={[0.31, 24, 16]} /></mesh><mesh ref={(e) => (caps.current[i] = e)} material={q.m} castShadow raycast={() => null}><sphereGeometry args={[0.31, 24, 16]} /></mesh></group>)}
    <Text h={1.5} font="Display" weight={900} position={[0, 0.22, 0.3]} fade={middle}>{n(total)}</Text><Text h={0.36} position={[0, -0.64, 0.3]} fade={middle}>solved</Text>
    {R.map((q, i) => <group key={q.k} position={[4.5, 2.5 - i * 1.4, 0.3]}><mesh position={[0.16, 0.2, 0]} material={q.m} raycast={() => null}><sphereGeometry args={[0.16, 20, 14]} /></mesh><Text h={0.4} align="left" position={[0.5, 0.2, 0]}>{q.t}</Text><Text h={0.36} weight={500} align="left" position={[0.5, -0.28, 0]}>{`${c.solved[q.k]} of ${c.goal[q.k]}`}</Text></group>)}
    <Text h={0.36} weight={500} align="left" position={[4.5, -1.9, 0.3]}>Global rank</Text><Text h={0.95} font="Display" weight={900} align="left" position={[4.5, -2.66, 0.3]}>{n(c.rank)}</Text></group>
}
// 3. Half a year of days standing in a circle
function DaysCircle() {
  const N = days.length, top = Math.max(1, ...days), ref = useRef(), o = useMemo(() => new THREE.Object3D(), []), geo = useMemo(() => { const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0); return g }, []), m = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.5 }), []), col = useMemo(() => new THREE.Color(), []), spin = useRef(), last = useRef(-1)
  useFrame(({ clock }) => { spin.current.rotation.z = clock.elapsedTime * 0.03 + (1 - grow()) * 1.2; const k = grow(), key = Math.round(k * 300) + tint.red.getHex() + Math.round(flight.night * 50); if (key === last.current) return; last.current = key; for (let i = 0; i < N; i++) { const a = PI / 2 - (i / N) * PI * 2, v = days[i] / top, r = 2.5; o.position.set(Math.cos(a) * r, Math.sin(a) * r, 0); o.rotation.set(0, 0, a - PI / 2); o.scale.set(0.066, 0.1 + v * 1.95 * smooth(0, 1, k * 1.6 - (i / N) * 0.6), 0.34 + v * 0.5); o.updateMatrix(); ref.current.setMatrixAt(i, o.matrix); if (v > 0.5) col.copy(tint.red); else col.copy(tint.ink).lerp(tint.bg, v ? 0 : 0.72); ref.current.setColorAt(i, col) } ref.current.instanceMatrix.needsUpdate = true; ref.current.instanceColor.needsUpdate = true })
  return <><group ref={spin}><instancedMesh ref={ref} args={[geo, m, N]} castShadow frustumCulled={false} raycast={() => null} /></group><Text h={2.1} font="Display" weight={900} position={[0, 0.42, 0.3]} fade={middle}>{n(total)}</Text><Text h={0.44} position={[0, -0.78, 0.3]} fade={middle}>solved</Text><Text h={0.35} weight={600} position={[0, -1.36, 0.3]} fade={middle}>{`Rank ${n(c.rank)}`}</Text></>
}
// 4. Three thick bars that fill up, with the rank on top
function ThickBars() {
  const W = 8.2, B = useMemo(() => [['easy', 'Easy', '#121111'], ['medium', 'Medium', '#dd2f18'], ['hard', 'Hard', '#8f8b83']].map(([k, t, col]) => ({ k, t, m: shiny(col), f: Math.min(1, c.solved[k] / c.goal[k]) })), []), back = useMemo(() => shiny('#dedbd3'), []), track = useMemo(() => new RoundedBoxGeometry(W, 0.86, 0.6, 5, 0.3), []), fills = useMemo(() => B.map((b) => new RoundedBoxGeometry(W * b.f, 1, 0.92, 5, 0.32)), [B]), refs = useRef([])
  useFrame(() => { const k = grow(); refs.current.forEach((r, i) => { if (!r) return; const s = Math.max(0.02, smooth(0, 1, k * 1.5 - i * 0.2)); r.scale.x = s; r.position.x = -W / 2 + (W * B[i].f * s) / 2 }) })
  return <group position={[0.2, 0, 0]}><Text h={0.4} weight={500} align="left" position={[-W / 2, 3.95, 0]}>Global rank</Text><Text h={1.75} font="Display" weight={900} align="left" position={[-W / 2 - 0.04, 2.75, 0]}>{n(c.rank)}</Text>
    {B.map((b, i) => <group key={b.k} position={[0, 0.35 - i * 1.95, 0]}><Text h={0.5} align="left" position={[-W / 2, 0.86, 0.2]}>{b.t}</Text><Text h={0.42} weight={500} align="right" position={[W / 2, 0.86, 0.2]}>{`${c.solved[b.k]} of ${c.goal[b.k]}`}</Text><mesh geometry={track} material={back} receiveShadow raycast={() => null} /><mesh ref={(e) => (refs.current[i] = e)} geometry={fills[i]} material={b.m} castShadow raycast={() => null} /></group>)}</group>
}
// 5. A speed dial: the needle shows how close you are to your goal
function Dial() {
  const goal = c.goal.easy + c.goal.medium + c.goal.hard, f = Math.min(1, total / goal), S = PI * 1.35, a0 = -S / 2, needle = useRef(), red = useMemo(() => slice(3.2, 3.95, a0, a0 + S * f, 0.6), []), rest = useMemo(() => slice(3.28, 3.87, a0 + S * f + 0.03, -a0, 0.34), []), mr = useMemo(() => shiny('#dd2f18'), []), mg = useMemo(() => shiny('#dedbd3'), []), mk = useMemo(() => shiny('#121111'), [])
  useFrame(({ clock }) => { const k = grow(); needle.current.rotation.z = -(a0 + S * f * k) + Math.sin(clock.elapsedTime * 2.2) * 0.006 })
  return <group position={[0, -0.75, 0]}><mesh geometry={red} material={mr} castShadow raycast={() => null} /><mesh geometry={rest} material={mg} receiveShadow raycast={() => null} />
    {Array.from({ length: 11 }, (_, i) => { const a = a0 + (S * i) / 10, r = 2.86; return <group key={i}><mesh position={[Math.sin(a) * r, Math.cos(a) * r, 0.1]} rotation={[0, 0, -a]} material={mk} raycast={() => null}><boxGeometry args={[i % 5 ? 0.05 : 0.1, i % 5 ? 0.22 : 0.36, 0.1]} /></mesh>{i % 5 === 0 && <Text h={0.42} position={[Math.sin(a) * 4.6, Math.cos(a) * 4.5, 0.2]}>{String(Math.round((goal * i) / 10))}</Text>}</group> })}
    <group ref={needle} position={[0, 0, 0.75]}><mesh position={[0, 1.2, 0]} material={mk} castShadow raycast={() => null}><coneGeometry args={[0.16, 2.9, 20]} /></mesh></group><mesh position={[0, 0, 0.75]} rotation={[PI / 2, 0, 0]} material={mk} castShadow raycast={() => null}><cylinderGeometry args={[0.46, 0.46, 0.5, 40]} /></mesh>
    <Text h={1.5} font="Display" weight={900} position={[0, -1.5, 0.6]} fade={middle}>{n(total)}</Text><Text h={0.42} position={[0, -2.5, 0.6]} fade={middle}>{`solved of ${goal}`}</Text><Text h={0.42} weight={600} position={[0, -3.2, 0.6]} fade={middle}>{`Rank ${n(c.rank)}`}</Text></group>
}
// 6. A medal with the rank, and three glass tubes that fill up
function Medal() {
  const T = useMemo(() => [['easy', 'Easy', '#121111'], ['medium', 'Medium', '#dd2f18'], ['hard', 'Hard', '#8f8b83']].map(([k, t, col]) => ({ k, t, col, m: shiny(col, { roughness: 0.3 }), f: Math.min(1, c.solved[k] / c.goal[k]) })), []), H = 5.6, glass = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.26, roughness: 0.06, depthWrite: false, side: 2 }), []), coin = useRef(), fill = useRef([]), mr = useMemo(() => shiny('#dd2f18', { roughness: 0.36 }), []), mw = useMemo(() => shiny('#f7f5f0'), []), star = useMemo(() => { const p = []; for (let i = 0; i < 48; i++) { const r = i % 2 ? 2.28 : 2.46, a = (i / 48) * PI * 2; p.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r)) } return new THREE.ExtrudeGeometry(new THREE.Shape(p), { depth: 0.42, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }) }, [])
  useFrame(({ clock }) => { const k = grow(); coin.current.rotation.y = (1 - k) * 5 + Math.sin(clock.elapsedTime * 0.7) * 0.16 + flight.mx * 0.15; fill.current.forEach((m, i) => { if (m) { const h = Math.max(0.05, H * T[i].f * smooth(0, 1, k * 1.5 - i * 0.2)); m.scale.y = h; m.position.y = -H / 2 + h / 2 } }) })
  return <><group ref={coin} position={[-2.75, 0.2, 0]}><mesh geometry={star} material={mr} castShadow raycast={() => null} /><mesh position={[0, 0, 0.5]} rotation={[PI / 2, 0, 0]} material={mw} raycast={() => null}><cylinderGeometry args={[1.96, 1.96, 0.08, 72]} /></mesh><Text h={0.4} color="#141414" position={[0, 0.92, 0.6]}>Rank</Text><Text h={1.06} font="Display" weight={900} color="#141414" position={[0, 0.08, 0.6]}>{n(c.rank)}</Text><Text h={0.36} color="#141414" position={[0, -0.86, 0.6]}>{`${n(total)} solved`}</Text></group>
    {T.map((t, i) => <group key={t.k} position={[1.15 + i * 1.62, 0.1, 0]}><mesh ref={(e) => (fill.current[i] = e)} material={t.m} castShadow raycast={() => null}><cylinderGeometry args={[0.5, 0.5, 1, 40]} /></mesh><mesh material={glass} raycast={() => null}><capsuleGeometry args={[0.62, H - 0.6, 12, 40]} /></mesh><Text h={0.72} font="Display" weight={900} position={[0, H / 2 + 0.85, 0.2]}>{String(c.solved[t.k])}</Text><Text h={0.38} position={[0, -H / 2 - 0.72, 0.2]}>{t.t}</Text></group>)}</>
}
// 7. A boarding pass: problems solved, rating and rank. You dive through it like a project screen
function pass(phone) {
  const cv = document.createElement('canvas'), W = phone ? 1300 : 2520, H = phone ? 1640 : 940, g = cv.getContext('2d'), K = '#141414', R = '#dd2f18', M = '#4e4b45'; cv.width = W; cv.height = H
  const put = (s, x, y, px, o = {}) => { g.font = `${o.w || 900} ${px}px ${o.f || 'Display'}`; g.fillStyle = o.c || K; g.textAlign = o.a || 'left'; g.fillText(s, x, y) }, small = (s, x, y, o) => put(s, x, y, 48, { f: 'Body', w: 600, c: M, ...o })
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.fillStyle = R; g.fillRect(0, 0, W, 184); put('LeetCode flight', phone ? 80 : 104, 112, 56, { f: 'Body', w: 720, c: '#fff' })
  const bars = (x, y, w, h) => { const P = [10, 8, 4, 14, 16, 10, 4, 16]; g.fillStyle = K; for (let i = 0, q = x; q < x + w - 12; q += P[i % 8], i++) if (i % 2 === 0) g.fillRect(q, y, P[i % 8], h) }, dash = (x0, y0, x1, y1) => { g.strokeStyle = '#bdb9af'; g.lineWidth = 6; g.setLineDash([16, 12]); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke() }, hole = (x, y) => { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x, y, 48, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over' }
  if (phone) { put(profile.first, W - 80, 112, 52, { f: 'Body', w: 640, c: '#fff', a: 'right' }); small('Problems solved', 80, 290); put(n(total), 70, 690, 530); small('Contest rating', 80, 830); put(n(c.rating), 74, 1000, 210); small('Longest streak', 720, 830); put(`${c.streak} days`, 714, 1000, 190); dash(80, 1110, W - 80, 1110); small('Global rank', 80, 1220); put(n(c.rank), 74, 1430, 250, { c: R }); bars(880, 1216, 340, 220); hole(0, 1110); hole(W, 1110) }
  else { put(profile.first, 1836, 112, 56, { f: 'Body', w: 720, c: '#fff' }); small('Problems solved', 104, 318); put(n(total), 92, 786, 590); small('Contest rating', 944, 318); put(n(c.rating), 934, 532, 240); small('Longest streak', 944, 648); put(`${c.streak} days`, 936, 808, 176); dash(1736, 212, 1736, H - 66); small('Global rank', 1836, 318); put(n(c.rank), 1826, 512, 212, { c: R }); bars(1836, 648, 580, 180); hole(1736, 0); hole(1736, H) }
  return new THREE.CanvasTexture(cv)
}
function Ticket({ phone }) {
  const map = useMemo(() => pass(phone), [phone]), w = phone ? 8.2 : 16.4, h = phone ? (8.2 * 1640) / 1300 : (16.4 * 940) / 2520
  return <TileScreen image={map} w={w} h={h} curve={phone ? 0.2 : 0.9} radius={0.14} rim={0} look={() => (flight.u < at.coding ? 0 : clamp(0, 1, (8 - ahead(at.coding)) / 7))} seen={() => smooth(-0.72, -0.5, flight.u - at.coding)} />
}
// the flat looks stand in the middle, the round ones on the right side
const CENTRE = c.look === 'ticket' || c.look === 'sentence'
const LOOKS = { sentence: () => null, ticket: Ticket, ring: OneRing, rings: ThreeRings, days: DaysCircle, bars: ThickBars, dial: Dial, medal: Medal }
export default function LeetCode() {
  const q = import.meta.env.DEV && new URLSearchParams(location.search).get('look'), Look = LOOKS[q || c.look] || Ticket, g = useRef(), tip = useRef(), { size } = useThree(), phone = size.width / size.height < 0.85, p = place[at.coding]
  useFrame(() => { const d = flight.u - at.coding; g.current.visible = d > -0.72 && d < 0.75; tip.current.rotation.y = (CENTRE ? -0.1 * (1 - smooth(0.12, 0.3, d)) : -0.2) + flight.mx * 0.1 - clamp(-0.4, 0, d) * 0.8 + (CENTRE ? 0 : smooth(0.12, 0.36, d) * 0.2); tip.current.rotation.x = -flight.my * 0.05 })
  return <group ref={g} position={[phone || CENTRE ? 0 : 4.9, CENTRE ? (phone ? 1.2 : 0.85) : phone ? 2.6 : 0.15, p.z]} scale={phone && !CENTRE ? 0.78 : 1}><group ref={tip}><Look phone={phone} /></group>{!CENTRE && <mesh position={[0.5, -0.5, -1.7]} receiveShadow raycast={() => null}><planeGeometry args={[30, 20]} /><shadowMaterial depthWrite={false} opacity={0.13} /></mesh>}</group>
}
