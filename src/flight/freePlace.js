// WHERE THE BUGS WALK
// Every bug takes the biggest free place of its topic. So it never comes onto the laptop, a screen, a block or the books, and never behind the words.
import * as THREE from 'three'
import { flight } from '../store.js'
import { BOOKS, LAPTOP, SCREEN, STOPS, at, place } from './path.js'

const DEEP = 13 // how far a bug is from the camera
const BODY = 2.64 // how long a bug is when its scale is 1
const REACH = 0.61 // from its middle to the tip of its longest leg, as a part of its length
const eye = new THREE.PerspectiveCamera(); eye.rotation.order = 'YXZ'

// the corners of the 3D thing at a stop: half width, from y to y, from z to z
const box = (w, y0, y1, z0, z1) => [-w, w].flatMap((x) => [y0, y1].flatMap((y) => [z0, z1].map((z) => [x, y, z])))
function thing(stop, phone) {
  const p = place[stop], b = BOOKS(phone), [, hy, hz] = LAPTOP.hinge, c = Math.cos(p.ry), s = Math.sin(p.ry)
  const [x, y, size, points] =
    stop === at.about ? [p.x, p.y + LAPTOP.down, LAPTOP.scale, [...box(1.6, 0, 0.2, -1.08, 1.08), ...box(1.6, hy, hy + 2.14 * Math.cos(LAPTOP.lean), hz + 2.14 * Math.sin(LAPTOP.lean), hz)]]
    : stop === at.skills ? [phone ? 0 : 2.95, 0.1, 1, box(5.25, -4.5, 2.8, -0.4, 1.1)] // with their shadow
    : stop === at.education ? [b.x, b.y, b.size, box(1.4, 0, 1.65, -1, 1)]
    : [p.x, p.y, 1, box(SCREEN.w / 2, -SCREEN.h / 2 - 0.7, SCREEN.h / 2, 0, 0.6)] // with its shadow
  return points.map(([a, b, d]) => new THREE.Vector3(x + size * (a * c + d * s), y + size * b, p.z + size * (d * c - a * s)))
}

// the biggest free place between these boxes. A box is [left, top, right, bottom] in pixels
function biggest([L, T, R, B], boxes) {
  const inside = (a, b) => (v) => v > a && v < b, X = [L, R, ...boxes.flatMap((b) => [b[0], b[2]]).filter(inside(L, R))], Y = [T, B, ...boxes.flatMap((b) => [b[1], b[3]]).filter(inside(T, B))]
  let best = null, score = 0
  for (const l of X) for (const r of X) if (r > l) for (const t of Y) for (const b of Y) if (b > t) {
    const s = Math.min(r - l, b - t) + Math.max(r - l, b - t) * 0.03
    if (s > score && !boxes.some((q) => q[0] < r && q[2] > l && q[1] < b && q[3] > t)) { score = s; best = [l, t, r, b] }
  }
  return best
}

export function freePlace(stop, W, H, phone) {
  const topic = document.getElementById(STOPS[stop]?.id), text = topic?.querySelector('.col'), menu = document.querySelector('header nav'), dock = document.querySelector('[data-hud] [aria-pressed]'), map = document.querySelector('[aria-label="Flight map"]'); if (!text || !menu || !dock || !flight.path) return null
  // how the camera stands at this stop
  const [x, y, z, yaw, pitch, roll, fov] = flight.path(stop); eye.position.set(x, y, z); eye.rotation.set(pitch, yaw, roll); eye.fov = fov; eye.aspect = W / H; eye.updateProjectionMatrix(); eye.updateMatrixWorld()
  // where the words are. A topic may still be small and far away, so that is taken out again
  const all = topic.getBoundingClientRect(), k = all.width / W, GAP = 14, words = [...text.children].map((e) => { const r = document.createRange(); r.setStartBefore(e); r.setEndAfter(e); if (e.tagName === 'H2') r.selectNodeContents(e); const q = r.getBoundingClientRect(); return [(q.left - all.left) / k - GAP, (q.top - all.top) / k - GAP, (q.right - all.left) / k + GAP, (q.bottom - all.top) / k + GAP] })
  // where the 3D thing is
  const P = thing(stop, phone).map((v) => v.project(eye)), X = P.map((v) => (v.x * 0.5 + 0.5) * W), Y = P.map((v) => (0.5 - v.y * 0.5) * H), far = phone ? 14 : 24, solid = [Math.min(...X) - far, Math.min(...Y) - far, Math.max(...X) + far, Math.max(...Y) + far]
  const edge = phone ? 14 : W * 0.03, right = map?.offsetWidth ? map.getBoundingClientRect().left - 12 : W - edge, free = biggest([edge, menu.getBoundingClientRect().bottom + 8, right, dock.getBoundingClientRect().top - 2], [...words, solid]); if (!free) return null
  const [l, t, r, b] = free, size = Math.max(24, Math.min(H * 0.115, 104, 0.6 * Math.min(r - l, b - t))), half = (from, to) => Math.max(2, Math.min(size * 2.4, (to - from) / 2 - size * REACH)) // half: how far it walks from the middle
  // from pixels to the 3D world
  const world = (px, py) => { const v = new THREE.Vector3((px / W) * 2 - 1, 1 - (py / H) * 2, 0.5).unproject(eye).sub(eye.position); return v.multiplyScalar(DEEP / v.dot(eye.getWorldDirection(new THREE.Vector3()))).add(eye.position) }
  const O = world(0, 0), A = world(1, 0).sub(O), D = world(0, 1).sub(O)
  return { x: (l + r) / 2, y: (t + b) / 2, rx: half(l, r), ry: half(t, b), size, scale: (size * A.length()) / BODY, put: (v, px, py) => v.copy(O).addScaledVector(A, px).addScaledVector(D, py), area: free, solid, words }
}
