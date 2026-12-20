// Big 3D words: the loading word and the red word PROJECTS
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import json from '../assets/fonts/display.json'
import { profile } from '../content/profile.js'
import { flight, gentle } from '../store.js'
import { PROJECTS, WORD_Z, holes, place, at } from './path.js'
import { tint } from './tint.js'
import { wordSize } from './wordSize.js'

const font = new FontLoader().parse(json)
// a word centred on 0,0. Also tells where the hole of one letter is
function make(text, size, depth, letter = -1) {
  const g = new TextGeometry(text, { font, size, depth, curveSegments: 10, bevelEnabled: false }); g.computeBoundingBox(); const b = g.boundingBox, cx = (b.min.x + b.max.x) / 2, cy = (b.min.y + b.max.y) / 2; g.translate(-cx, -cy, -depth); let hole = null
  if (letter >= 0) { const s = font.generateShapes(text, size), withHole = s.filter((x) => x.holes.length)[letter], q = withHole.holes[0].getPoints(12), X = q.map((p) => p.x), Y = q.map((p) => p.y); hole = [(Math.min(...X) + Math.max(...X)) / 2 - cx, (Math.min(...Y) + Math.max(...Y)) / 2 - cy] }
  return { g, hole, w: b.max.x - b.min.x, h: b.max.y - b.min.y }
}
const inks = () => [new THREE.MeshBasicMaterial({ color: tint.ink, transparent: true }), new THREE.MeshStandardMaterial({ color: tint.red, roughness: 0.55, transparent: true })]

export function LoadingWord() {
  const { size: s } = useThree(), ref = useRef(), m = useMemo(inks, []), word = useMemo(() => { const { size } = wordSize(s.width, s.height), r = make(profile.first.toUpperCase(), size, 2.6, 0); holes.d = r.hole; return r }, [s.width, s.height])
  useFrame(() => { ref.current.visible = flight.intro < 0.999; m[0].color.copy(tint.ink); m[1].color.copy(tint.red) })
  return <mesh ref={ref} geometry={word.g} material={m} position={[0, 0, WORD_Z]} raycast={() => null} />
}

holes.o = make('PROJECTS', 1, 1, 2).hole // the holes in this word are P, R, O. This must be known before the route is made

export function RedWord() {
  const ref = useRef(), { size } = useThree(), phone = size.width / size.height < 0.85, word = useMemo(() => make('PROJECTS', PROJECTS(phone), 3), [phone])
  const m = useMemo(() => [new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false, transparent: true }), new THREE.MeshStandardMaterial({ color: '#b3200d', roughness: 0.6, transparent: true })], [])
  useFrame(() => { const d = flight.u - at.projects; ref.current.visible = d > -0.8 && d < 0.7; m[0].opacity = m[1].opacity = gentle(-0.8, -0.58, d) })
  return <mesh ref={ref} geometry={word.g} material={m} position={[0, 0, place[at.projects].z]} raycast={() => null} />
}
