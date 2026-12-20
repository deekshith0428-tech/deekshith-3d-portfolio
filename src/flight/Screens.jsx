// The five projects: left, right, left, right, left
import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { projects } from '../content/projects.js'
import { flight, clamp, gentle, get, smooth } from '../store.js'
import { assets } from './assets.js'
import { FIRST_PROJECT, SCREEN, ahead, place } from './path.js'
import { openProject } from '../ui/actions.js'
import TileScreen from './TileScreen.jsx'

function ProjectScreen({ i }) {
  const s = FIRST_PROJECT + i, p = place[s], g = useRef(), hover = useRef(false), open = () => (flight.openAt === s ? flight.open : 0)
  useFrame(({ clock }) => { const d = flight.u - s; g.current.visible = d > -0.85 && d < 0.62; const t = clock.elapsedTime + i * 2, still = 1 - open(); g.current.position.y = p.y + Math.sin(t * 0.7) * 0.07 * (1 - clamp(0, 1, (d - 0.04) * 8)) * still; g.current.rotation.z = Math.sin(t * 0.5) * 0.006 * still })
  const click = (e) => { e.stopPropagation(); if (Math.abs(flight.u - s) < 0.3 && get().phase === 'ready') openProject(i) }
  return (
    <group ref={g} position={[p.x, p.y, p.z]} rotation={[0, p.ry, 0]} onClick={click} onPointerOver={() => { if (Math.abs(flight.u - s) < 0.3) { hover.current = true; document.body.style.cursor = 'pointer' } }} onPointerOut={() => { hover.current = false; document.body.style.cursor = '' }}>
      <TileScreen image={assets.screens[i]} w={SCREEN.w} h={SCREEN.h} curve={0.55} flat={open} hover={hover} look={() => (flight.u < s ? 0 : clamp(0, 1, (8.8 - ahead(s)) / 8.4))} seen={() => gentle(s - 0.84, s - 0.6, flight.u)} />
    </group>
  )
}
// two small screens beside your name at the start
function Beside({ i, x, y, ry }) {
  const g = useRef(); useFrame(({ clock }) => { g.current.visible = flight.u < 0.6 && flight.intro > 0.3; g.current.position.y = y + Math.sin(clock.elapsedTime * 0.8 + i) * 0.12 })
  return <group ref={g} position={[x, y, -5]} rotation={[0, ry, 0]}><TileScreen image={assets.screens[i]} w={5.6} h={3.5} curve={0.35} radius={0.15} look={() => 0} seen={() => 1 - smooth(0.14, 0.32, flight.u)} /></group>
}
export function ProjectScreens() {
  const { size } = useThree(), wide = size.width / size.height > 1.7
  return <>{projects.slice(0, 5).map((p, i) => <ProjectScreen key={p.id} i={i} />)}{wide && <><Beside i={0} x={-13.1} y={-2.9} ry={0.5} /><Beside i={2} x={13.1} y={-3.2} ry={-0.5} /></>}</>
}
