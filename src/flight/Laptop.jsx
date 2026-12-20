// The laptop in About. It comes in closed, turns round once, lands and opens. Then you dive into its screen.
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { profile } from '../content/profile.js'
import { education } from '../content/education.js'
import { flight, gentle, smooth, clamp, lerp } from '../store.js'
import { assets } from './assets.js'
import { join } from './join.js'
import { place, ahead, at, soft, LAPTOP } from './path.js'
import { tint } from './tint.js'
import TileScreen from './TileScreen.jsx'

// THE SHOW, in seconds. It starts as soon as you can see the laptop, and it runs by itself
const TURN = 1.75 // how long it takes to turn round once
const OPEN = 1.15 // how long the lid takes to open
const EARLY = 0.3 // the lid starts this much before the turn is over, so both feel like one movement
const LAND = [1, 2] // from when to when it goes down to its place
const HIGH = 1.9, PHONE = 2.5, TILT = 0.78 // how high it flies before that (higher on a phone, so it stays clear of the title), and how much you see it from above
const ALL = TURN - EARLY + OPEN

// the red letters on the lid
function drawLetters(text) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); let px = 660, m; do { g.font = `900 ${(px -= 10)}px Display`; m = g.measureText(text) } while (px > 60 && (m.width > 1000 || m.actualBoundingBoxAscent > 490))
  g.fillStyle = '#fff'; g.fillText(text, 512 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2, 256 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); const t = new THREE.CanvasTexture(c); t.anisotropy = 12; return t
}
function drawScreen() {
  const c = document.createElement('canvas'); c.width = 1600; c.height = 1000; const g = c.getContext('2d'); g.fillStyle = '#141312'; g.fillRect(0, 0, 1600, 1000); g.fillStyle = '#221f1d'; g.fillRect(0, 0, 1600, 84); g.fillStyle = '#f4f2ed'; g.font = '600 34px Code'; g.fillText('about.js', 64, 54)
  const L = [['const ', '#ff6a52', 'me', '#fff', ' = {', '#9c978e'], ['  name: ', '#9c978e', `"${profile.first}"`, '#fff', ',', '#9c978e'], ['  studies: ', '#9c978e', '"Computer Science"', '#fff', ',', '#9c978e'], ['  college: ', '#9c978e', `"${education.college}"`, '#fff', ',', '#9c978e'], ['  builds: ', '#9c978e', '["AI", "web apps"]', '#fff', ',', '#9c978e'], ['  bugs: ', '#9c978e', 'fixing', '#ff6a52', ',', '#9c978e'], ['}', '#9c978e'], [], ['ship', '#ff6a52', '(me)', '#fff']]
  g.font = '600 58px Code'; L.forEach((l, i) => { const y = 190 + i * 88; g.fillStyle = '#57524b'; g.fillText(String(i + 1), 64, y); let x = 160; for (let k = 0; k < l.length; k += 2) { g.fillStyle = l[k + 1]; g.fillText(l[k], x, y); x += g.measureText(l[k]).width } if (i === 8) { g.fillStyle = '#e5331c'; g.fillRect(x + 12, y - 48, 30, 60) } })
  return new THREE.CanvasTexture(c)
}
export default function Laptop() {
  const root = useRef(), turn = useRef(), top = useRef(), time = useRef(0), p = place[at.about]
  const { model, lid, screen, cover, body, letters } = useMemo(() => {
    const model = assets.laptop, lid = model.getObjectByName('lid')
    const parts = (model.userData.parts ??= (() => {
      const PAINT = { alu: { color: '#d3d3d1', metalness: 0.75, roughness: 0.36 }, padm: { color: '#c3c3c0', metalness: 0.75, roughness: 0.36 }, key: { color: '#1b1c1e', roughness: 0.6 } }, M = {}, all = (...names) => { const L = []; names.forEach((n) => model.getObjectByName(n).traverse((o) => o.isMesh && L.push(o))); return L }
      model.traverse((o) => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; const n = o.material.name; o.material = M[n] ??= PAINT[n] ? new THREE.MeshStandardMaterial(PAINT[n]) : o.material })
      const cover = all('lid').filter((o) => { const glass = o.material.name === 'screen'; if (glass) o.visible = false; return !glass })
      all('battery', 'board').forEach((o) => o.removeFromParent()) // the inside of the laptop, nobody sees it
      return { cover, body: join(model, all('bottom', 'keys', 'topcase')) } // 130 small parts become a few big ones
    })())
    return { model, lid, screen: drawScreen(), letters: new THREE.MeshBasicMaterial({ map: drawLetters(profile.initials), transparent: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -40 }), ...parts }
  }, [])
  useFrame(({ clock, camera }) => {
    const u = flight.u, d = u - at.about, near = ahead(at.about); root.current.visible = d > -0.86 && d < 0.6; if (!root.current.visible) { if (d < 0) time.current = 0; return } root.current.scale.setScalar(LAPTOP.scale * Math.max(0.001, gentle(-0.86, -0.64, d)))
    // when you fly back the show runs backwards, and when you fly on early it hurries. So the lid is always open before you dive into the screen
    let t = time.current + (flight.v < 0 && d < -0.02 ? -1.6 : 1) * flight.dt; if (d > 0) t = Math.max(t, ALL * smooth(0, 0.2, d)); if (flight.calm) t = ALL; t = time.current = clamp(0, ALL, t)
    const o = (flight.lid = gentle(TURN - EARLY, ALL, t)), up = 1 - gentle(LAND[0], LAND[1], t); turn.current.rotation.set(TILT * up, (soft(t / TURN) - 1) * Math.PI * 2, 0); turn.current.position.y = ((camera.aspect < 0.85 ? PHONE : HIGH) * up) / LAPTOP.scale
    lid.rotation.x = lerp(1.54, LAPTOP.lean, o); top.current.position.copy(lid.position); top.current.rotation.copy(lid.rotation); letters.color.copy(tint.red)
    const a = d < 0 || near > 4.3, b = d < 0 || near > 2.2; cover.forEach((o) => (o.visible = a)); body.forEach((o) => (o.visible = b))
    root.current.position.y = LAPTOP.down + p.y + (Math.sin(clock.elapsedTime * 0.8) * 0.06) * (1 - clamp(0, 1, (d - 0.04) * 8))
  })
  return (
    <group ref={root} position={[p.x, LAPTOP.down, p.z]} rotation={[0, p.ry, 0]} scale={LAPTOP.scale}>
      <group ref={turn}>
        <primitive object={model} />
        <group ref={top}>
          <mesh material={letters} position={[0, LAPTOP.mid, -0.0315]} rotation={[Math.PI, 0, 0]}><planeGeometry args={[1.02, 0.51]} /></mesh>
          <TileScreen image={screen} w={2.98} h={1.8625} radius={0.03} rim={0} shadow={false} position={[0, LAPTOP.mid, 0.045]} flat={() => 1 - smooth(0.5, 0.95, flight.lid)} look={() => (flight.u < at.about ? 0 : clamp(0, 1, (6.6 - ahead(at.about)) / 6.2))} />
        </group>
      </group>
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 14]} /><shadowMaterial depthWrite={false} opacity={0.2} /></mesh>
    </group>
  )
}
