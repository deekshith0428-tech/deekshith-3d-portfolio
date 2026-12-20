// The whole 3D world
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { colours } from '../content/profile.js'
import { flight, set, useSite, clamp, lerp, smooth } from '../store.js'
import { route, redness, place, front, holes, WORD_Z, SCREEN } from './path.js'
import { tint } from './tint.js'
import SpeedLines from './SpeedLines.jsx'
import CodeRush from './CodeRush.jsx'
import { LoadingWord, RedWord } from './Words.jsx'
import Laptop from './Laptop.jsx'
import SkillBlocks from './SkillBlocks.jsx'
import { ProjectScreens } from './Screens.jsx'
import Books from './Books.jsx'
import LeetCode from './LeetCode.jsx'
import Bugs from './Bugs.jsx'

export default function Flight() {
  const covered = useSite((s) => s.quick || s.landed || s.resume || s.secret)
  return (
    <div className="fixed inset-0" role="img" aria-label="A 3D flight through my work. Scroll to move forward.">
      <Canvas flat shadows="percentage" dpr={[1, 1.75]} frameloop={covered ? 'never' : 'always'} camera={{ fov: 52, near: 0.1, far: 150, position: [0, 0, 53] }} gl={{ antialias: true, powerPreference: 'high-performance' }}>
        <World /><Pilot /><SpeedLines /><CodeRush /><LoadingWord /><RedWord /><Laptop /><SkillBlocks /><ProjectScreens /><Books /><LeetCode /><Bugs />
      </Canvas>
    </div>
  )
}

const P = new THREE.Color(colours.paper), NP = new THREE.Color(colours.nightPaper), I = new THREE.Color(colours.ink), NI = new THREE.Color(colours.nightInk), RD = new THREE.Color(colours.red), NR = new THREE.Color(colours.nightRed), W = new THREE.Color('#ffffff')
// colours, fog and light
function World() {
  const { gl, scene, camera } = useThree(), light = useRef()
  if (import.meta.env.DEV) Object.assign(window, { scene, gl, cam: camera })
  useEffect(() => { const g = new THREE.PMREMGenerator(gl), t = g.fromScene(new RoomEnvironment(), 0.04).texture; scene.environment = t; scene.environmentIntensity = 0.95; scene.fog = new THREE.Fog(colours.paper, 17, 58); scene.background = new THREE.Color(colours.paper); return () => { t.dispose(); g.dispose() } }, [gl, scene])
  useFrame(({ camera }) => {
    const n = flight.night, r = redness(flight.u); tint.red.lerpColors(RD, NR, n)
    tint.bg.lerpColors(P, NP, n).lerp(tint.red, r); tint.ink.lerpColors(I, NI, n).lerp(W, r); tint.grey.lerpColors(tint.ink, tint.bg, 0.62); tint.line.copy(tint.red).lerp(W, r); tint.r = r
    scene.background.copy(tint.bg); scene.fog.color.copy(tint.bg); scene.environmentIntensity = lerp(0.58, 0.4, n)
    const l = light.current, f = camera.getWorldDirection(dir); l.target.position.copy(camera.position).addScaledVector(f, 11); l.target.updateMatrixWorld(); l.position.copy(l.target.position).add(off); l.intensity = lerp(2.5, 1.7, n)
  })
  return <directionalLight ref={light} castShadow color="#fff8ee" shadow-mapSize={[2048, 2048]} shadow-radius={7} shadow-normalBias={0.04} shadow-bias={-0.0003}><orthographicCamera attach="shadow-camera" args={[-13, 13, 13, -13, 0.5, 46]} /></directionalLight>
}
const dir = new THREE.Vector3(), off = new THREE.Vector3(-5, 14, 9)

// moves the camera along the route
function Pilot() {
  const { camera, size, gl } = useThree(), phone = size.width / size.height < 0.85, path = useMemo(() => (flight.path = route(size.width, size.height)), [size.width, size.height]), p = useMemo(() => [], []), frames = useRef(0), slow = useRef({ t: 0, n: 0, was: 0, back: 1, off: false }), wide = useRef(0)
  useEffect(() => { camera.rotation.order = 'YXZ' }, [camera])
  useFrame((st) => {
    const warm = frames.current > 1 && frames.current < 26 && flight.intro === 0 // behind the loading screen: draw every place once, so the first flight has no hiccup
    if (warm) flight.u = ((frames.current - 1) >> 1) - ((frames.current - 1) % 2 ? 0.35 : 0); else if (frames.current === 26) flight.u = flight.goal
    path(flight.u, p); let [x, y, z, yaw, pitch, roll, fov, sway] = p; const q0 = flight.pos, moved = warm || flight.intro < 1 ? 0 : Math.hypot(x - q0[0], y - q0[1], z - q0[2]) / flight.dt; flight.speed += (Math.min(90, moved) - flight.speed) * 0.2; q0[0] = x; q0[1] = y; q0[2] = z
    if (flight.intro < 1 && !warm) { // the first dive, through the hole in the letter D
      const D = phone ? 20 : 9; z = lerp(WORD_Z + D, 9, flight.intro); const k = smooth(WORD_Z + D, WORD_Z + 2.4, z) * (1 - smooth(WORD_Z - 3, WORD_Z - 20, z)); x = holes.d[0] * k; y = holes.d[1] * k; sway = flight.intro > 0.75 ? (flight.intro - 0.75) * 4 : 0; fov = 52 + (phone ? 14 * smooth(0.6, 1, flight.intro) : 0) + 16 * smooth(0.05, 0.4, flight.intro) * (1 - smooth(0.6, 1, flight.intro))
    }
    if (flight.open > 0 && flight.openAt >= 0) { // "Open project": glide until the screen stands where the demo stands on the page
      const q = place[flight.openAt], o = flight.open, { x: sx, y: sy, w } = flight.spot || { x: size.width * 0.06, y: size.height * 0.3, w: size.width * 0.88 }, one = SCREEN.w / w // one = size of one pixel in the world
      const b = front(q, (size.height * one) / 2 / Math.tan((fov * Math.PI) / 360), (size.width / 2 - sx - w / 2) * one, (sy + (w * SCREEN.h) / SCREEN.w / 2 - size.height / 2) * one); x = lerp(x, b[0], o); y = lerp(y, b[1], o); z = lerp(z, b[2], o); yaw = lerp(yaw, q.ry, o); pitch *= 1 - o; roll *= 1 - o; sway *= 1 - o
    }
    // the mouse moves the camera a little to the side, and it keeps looking at the thing in front of you. So the thing turns, but it never slides over the words
    const mx = flight.mx * sway, my = flight.my * sway, c = Math.cos(yaw), s = Math.sin(yaw)
    camera.position.set(x + c * mx * 0.75, y + my * 0.42, z - s * mx * 0.75); camera.rotation.set(pitch - my * 0.03, yaw + mx * 0.045, roll)
    // the view opens a little when you fly fast. It follows slowly, so it never pumps
    wide.current += ((flight.calm ? 0 : clamp(0, 4, flight.speed * 0.12)) - wide.current) * (1 - Math.exp(-flight.dt * 2.2)); const f = fov + wide.current; if (Math.abs(f - camera.fov) > 0.002) { camera.fov = f; camera.updateProjectionMatrix() }
    if (++frames.current === 30) set({ sceneReady: true })
    // If a computer is too slow, draw fewer pixels. This changes only while the camera stands still, so nobody sees it.
    // If fewer pixels do not help, go back to the sharp picture
    const a = slow.current, dpr = gl.getPixelRatio(); if (flight.intro < 1 || a.off) return
    if (Math.abs(flight.v) > 0.0006) { a.t += flight.dt; a.n++ } else if (a.n > 150) {
      const one = a.t / a.n; a.t = a.n = 0 // time for one picture, in seconds
      if (a.was && one > a.was * 0.93) { st.setDpr(a.back); a.off = true } else if (one > 0.0186 && dpr > 0.85) { a.was = one; a.back = dpr; st.setDpr(Math.max(0.8, dpr * 0.82)) } else a.was = 0
    }
  }, -1)
  return null
}
