// Big lines of code that stand like walls between the stops, so the flight is never empty
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { coding } from '../content/coding.js'
import { flight, smooth } from '../store.js'
import { useFrame } from '@react-three/fiber'
import { route, pace, STOPS, LAST, at } from './path.js'
import { tint } from './tint.js'
import { ZONE, zone } from './zone.js'

// words between # # are red
const LINES = ['#def# answer(question):', '    pages = search(question, top=#3#)', '    #return# model.ask(question, pages)', '#const# site = build(#"portfolio"#)', 'git commit -m #"fix the last bug"#', '#while# (learning) keepGoing();', '#SELECT# name #FROM# ideas #WHERE# good;', '#for# epoch #in# range(#20#):', '    loss = train(model, data)', '#if# (bug) fix(bug);', '#import# torch', 'vector<#int#> dp(n + #1#, #0#);', 'docker compose up', '#await# fetch(#"/api/answer"#)', '#return# left + right;', 'score = match(resume, job)', '#class# Agent:', 'npm run dev', 'print(#"hello, world"#)', 'tree.insert(root, value)']
const ROWS = LINES.length, TW = 2048, TH = 2048, RH = TH / ROWS
function atlas() {
  const c = document.createElement('canvas'); c.width = TW; c.height = TH; const g = c.getContext('2d'); g.font = `700 ${RH * 0.72}px Code`; g.textBaseline = 'middle'
  const len = LINES.map((l, i) => { let x = 8; l.split('#').forEach((s, j) => { g.fillStyle = j % 2 ? '#0f0' : '#f00'; g.fillText(s, x, (i + 0.5) * RH); x += g.measureText(s).width }); return Math.min(1, (x + 8) / TW) })
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return { t, len }
}
export default function CodeRush() {
  const ref = useRef()
  const { geo, mat, M } = useMemo(() => {
    const { t, len } = atlas(), path = route(), rnd = ((s) => () => ((s = (s * 16807) % 2147483647) / 2147483647))(5), M = [], row = [], part = [], d = new THREE.Object3D(); let n = 3
    for (let i = 0; i < LAST; i++) {
      if (i === at.projects - 1 || (i === at.education && coding.look === 'ticket')) continue // the red moment and the LeetCode ticket stay clean
      const next = STOPS[i + 1].side || 0, level = path.leg(i, 0.6)[1] // one height for the whole gap
      // five lines on one side and two on the other. Each has its own height, so they never cover each other
      const SPOT = [[1, -3.1], [1, 0.1], [1, 3.3], [1, -1.5], [1, 1.7], [-1, -3.3], [-1, 3.9]]
      SPOT.forEach(([s, y], k) => {
        const p = path.leg(i, 0.36 + (k / 7) * 0.42), side = s * (next ? -next : i % 2 ? 1 : -1), r = n++ % ROWS, h = 0.62 + rnd() * 0.3, w = (len[r] * TW * h) / RH, x = side * (6.8 + rnd() * 2.2)
        d.position.set(p[0] + x, level + y, p[2] - 5 - rnd() * 3); d.rotation.set(0, -side * (Math.PI / 2 - 0.12) + p[3] * 0.5, 0); d.scale.set(w, h, 1); d.updateMatrix(); M.push(d.matrix.clone()); row.push(r); part.push(len[r])
      })
    }
    const geo = new THREE.PlaneGeometry(1, 1); geo.setAttribute('row', new THREE.InstancedBufferAttribute(new Float32Array(row), 1)); geo.setAttribute('len', new THREE.InstancedBufferAttribute(new Float32Array(part), 1))
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: 2, uniforms: { map: { value: t }, ink: { value: tint.ink }, red: { value: tint.line }, on: { value: 1 }, zone: { value: zone } },
      vertexShader: `attribute float row, len; varying vec2 q; varying float d; varying vec4 at; void main(){ q = vec2(uv.x * len, 1. - (row + 1. - uv.y) / ${ROWS}.); vec4 m = modelViewMatrix * instanceMatrix * vec4(position, 1.); d = -m.z; at = gl_Position = projectionMatrix * m; }`,
      fragmentShader: `${ZONE.head} uniform sampler2D map; uniform vec3 ink, red; uniform float on; varying vec2 q; varying float d; void main(){ vec4 c = texture2D(map, q); float a = max(c.r, c.g) * c.a; a *= smoothstep(.3, 2.2, d) * (1. - smoothstep(16., 40., d)) * ${ZONE.alpha} * (1. - smoothstep(.74, .9, abs(at.y / at.w))); if (a < .01) discard; gl_FragColor = vec4(mix(ink, red, step(c.r, c.g)), a * .9 * on);
#include <colorspace_fragment>
      }`,
    })
    return { geo, mat, M }
  }, [])
  // the code hides when you stop at a topic, so the text stays easy to read
  useFrame(() => { mat.uniforms.on.value = flight.intro < 1 ? 0 : smooth(0.78, 0.97, pace(flight.u)) * (1 - flight.cruise); if (ref.current) ref.current.visible = mat.uniforms.on.value > 0.02 || flight.intro === 0 }) // intro 0: drawn once behind the loading screen, so the first flight has no hiccup
  return <instancedMesh ref={(m) => { ref.current = m; if (m && !m.userData.done) { M.forEach((x, i) => m.setMatrixAt(i, x)); m.instanceMatrix.needsUpdate = true; m.userData.done = true } }} args={[geo, mat, M.length]} frustumCulled={false} raycast={() => null} />
}
