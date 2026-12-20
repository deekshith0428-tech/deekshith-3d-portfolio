// THE FLIGHT ROUTE
// Every topic is one stop. "u" counts stops: u = 1 is About, u = 1.5 is half way to Skills.
import { projects } from '../content/projects.js'
import { coding } from '../content/coding.js'
import { clamp, flight, gentle, smooth } from '../store.js'

export const GAP = 27 // distance between two stops
export const STOPS = [
  { id: 'home', name: 'Start' },
  { id: 'about', name: 'About', side: 1 },
  { id: 'skills', name: 'Skills' },
  { id: 'projects', name: 'AI projects' },
  ...projects.map((p, i) => ({ id: p.id, name: p.name, project: i, side: i % 2 ? 1 : -1 })), // left, right, left, right, left
  { id: 'education', name: 'Education', side: 1 },
  { id: 'coding', name: 'LeetCode' },
  { id: 'resume', name: 'Resume' },
]
export const LAST = STOPS.length - 1
export const at = Object.fromEntries(STOPS.map((s, i) => [s.id, i]))
export const FIRST_PROJECT = at.projects + 1
export const SCREEN = { w: 8.4, h: 5.25 } // size of a project screen
export const BOOKS = (phone) => (phone ? { x: 0, y: 0.3, size: 1.7 } : { x: 4.1, y: -2.1, size: 2.15 }) // where the books stand in Education, and how big they are

const HEIGHT = [0, 0.2, 0, 0, 0.7, -0.7, 0.9, -0.5, 0.6, 0, 0, 0]
// where each stop stands in the world, and how much it is turned
export const place = STOPS.map((s, i) => {
  const side = s.side || 0, p = s.project !== undefined
  return { x: side * 5.4, y: HEIGHT[i] || 0, z: -i * GAP - (s.id === 'resume' ? 4 : 0), ry: p || s.id === 'about' ? -side * 0.3 : 0, side }
})
// a point in front of a stop: d = distance, across = to the right, up
export const front = (p, d, across = 0, up = 0) => [p.x + Math.sin(p.ry) * d + Math.cos(p.ry) * across, p.y + up, p.z + Math.cos(p.ry) * d - Math.sin(p.ry) * across]

// the laptop in About: hinge, lean of the lid and size, so the camera can dive exactly into its screen
export const LAPTOP = { scale: 2.05, down: -1.95, lean: -0.314, hinge: [0, 0.17, -1.07], mid: 1.08 }
const laptop = (() => {
  const p = place[at.about], S = LAPTOP.scale, y = (LAPTOP.hinge[1] + LAPTOP.mid * Math.cos(LAPTOP.lean)) * S + LAPTOP.down, back = (LAPTOP.hinge[2] + LAPTOP.mid * Math.sin(LAPTOP.lean)) * S
  return { ...p, x: p.x + Math.sin(p.ry) * back, y: p.y + y, z: p.z + Math.cos(p.ry) * back }
})()

export const planes = place.map((p, i) => (i === at.about ? laptop : p))

// holes the camera flies through: the D of the loading word and the O of PROJECTS (filled in by Words.jsx)
export const holes = { d: [-5.2, 0], o: [0, 0] }
export const PROJECTS = (phone) => (phone ? 4.7 : 8.6) // size of the word PROJECTS
export const WORD_Z = 44 // the loading word stands here, in front of the start

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)

// HOW FAST YOU FLY BETWEEN TWO STOPS
// A soft start, the top speed a little before the middle, then a long and slow arrival.
// Bigger numbers = softer. START is for leaving a stop, END is for coming close to the next one.
const START = 1.2, END = 1.7, WAIT = [0.002, 0.03], N = 600 // WAIT: how much of the scroll belongs to standing still, after and before a stop
const SPEED = (t) => Math.pow(t, START) * Math.pow(1 - t, END), TOP = SPEED(START / (START + END)), FAR = [0]
for (let k = 1; k <= N; k++) FAR.push(FAR[k - 1] + (SPEED((k - 1) / N) + SPEED(k / N)) / 2)
const inner = (f) => clamp(0, 1, (f - WAIT[0]) / (1 - WAIT[0] - WAIT[1]))
export const soft = (f) => { const t = inner(f) * N, k = Math.min(N - 1, Math.floor(t)); return (FAR[k] + (FAR[k + 1] - FAR[k]) * (t - k)) / FAR[N] }
// 0 = standing at a stop, 1 = top speed. Used to show the lines only while you really fly
export const pace = (u) => { const v = SPEED(inner(u - Math.floor(u))) / TOP; return v + (1 - v) * flight.cruise }

// The camera is slower where it flies through something: a screen, a letter, the skill blocks
const SLOW = 1.4, WIDE = 8 // how much slower, and how long this slow zone is

// where the text of a topic begins, in pixels from the top
const textTop = (id, height) => { const s = document.getElementById(id), e = s?.querySelector('.col'); if (!e) return height * 0.66; const a = s.getBoundingClientRect(); return ((e.getBoundingClientRect().top - a.top) / a.height) * height }

// A PHONE, or a tablet held upright, shows the text under the 3D things. There every thing fills the free place between the menu and the text.
// A LAPTOP shows them side by side. If the window is not so wide, like a tablet held sideways, the camera stands a little further back, so nothing is cut off at the sides.
export function route(width = 1600, height = 800) {
  const wide = width / height, phone = wide < 0.85, back = (need) => Math.max(1, need / wide)
  const W = [], STOP = [], GATE = [], gate = (...a) => { GATE.push(W.length); add(...a) }, F = phone ? 66 : 52, add = (p, yaw = 0, pitch = 0, roll = 0, fov = F, sway = 1) => W.push([...p, yaw, pitch, roll, fov, sway]), stop = (...a) => { STOP.push(W.length); add(...a) }
  // only for phones. low: how far the middle of the free place is above the middle of the screen. fit: how far away the camera stands, and how much lower than the thing
  // w, h = size of the thing, part = how much of the width it may fill
  const V = 2 * Math.tan((F * Math.PI) / 360), middle = (id) => (Math.max(120, textTop(id, height)) + 64) / 2, low = (id) => 0.5 - middle(id) / height, PART = width < 600 ? 0.92 : 0.84
  const fit = (id, w, h, part = PART) => { const d = Math.max(w / (part * V * wide), (h * height) / (1.6 * (middle(id) - 64) * V)); return [d, low(id) * V * d] }
  const stopAt = (i) => {
    const p = planes[i], id = STOPS[i].id
    if (phone) {
      if (STOPS[i].project !== undefined) { const [d, y] = fit(id, 8.5, 5.5); return front(p, d, 0, -y) }
      if (id === 'about') return front(p, fit(id, 6.56, 3.9)[0] + 5.1, 0, 0.3) // 5.1: the front edge of the laptop is so much closer than its screen
      if (id === 'skills') { const [d, y] = fit(id, 10.5, 7); return [0, -0.7 - y, p.z + d + 0.5] }
      if (id === 'projects') return [0, -0.4, p.z + 18 / (V * wide)]
      if (id === 'education') { const [d, y] = fit(id, 4.8, 3.4, 0.7); return [0, 1.7 - y, p.z + d + 1.5] }
    }
    if (STOPS[i].project !== undefined) return front(p, 9.3 * back(1.8), -p.side * 2.9)
    if (id === 'about') return front(p, 10.6 * back(1.5), -3.6, 0.2)
    if (id === 'skills') return [0, 0.1, p.z + 12.8 * back(1.5)]
    if (id === 'projects') return [0, 0.2, p.z + 15.5 * back(2.05)]
    if (id === 'education') return [0, 0.4, p.z + 10.8 * back(1.8)]
    if (id === 'coding') return [0, 0.15, p.z + (phone ? 18 : 12.6)]
    return [0, 0, p.z + 12]
  }
  // how far the camera looks down at the laptop, so it stands in the middle of the free place
  const look = (id) => { if (id !== 'about') return 0; if (!phone) return -0.1; const d = fit(id, 6.56, 3.9)[0]; return (Math.atan(1.77 / (d + 5.8)) - Math.atan(2.75 / d)) / 2 - Math.atan(low(id) * V) }
  // the points you fly through, in order
  const m0 = [-2.4, 0.8, -8]; stop([0, 0, 9]); add(m0, laptop.ry * 0.62, 0, 0.05, F + 3)
  for (let i = 1; i <= LAST; i++) {
    const p = planes[i], id = STOPS[i].id, next = i < LAST ? stopAt(i + 1) : null, yaw = p.ry, roll = -p.side * 0.05
    stop(stopAt(i), yaw, look(id)); if (i === LAST) break
    let out, turn = 0
    if (STOPS[i].project !== undefined) { gate(front(p, 0.04), yaw * 0.95, 0, roll, F + 5, 0.2); out = front(p, -7); add(out, turn = yaw * 0.4, 0, 0, F + 4) }
    else if (id === 'about') { gate([p.x, p.y, p.z], yaw, LAPTOP.lean, 0, F + 5, 0.1); out = [p.x - Math.sin(yaw) * 7, p.y - 1.5, p.z - Math.cos(yaw) * 7]; add(out, turn = yaw * 0.4, -0.1, 0, F + 4) }
    else if (id === 'skills') { const x = phone ? 0 : 2.95; gate([x, 0, p.z + 1], 0, 0, 0.04, F + 4, 0.4); out = [x, 0, p.z - 7]; add(out, 0, 0, 0, F + 3) }
    else if (id === 'projects') { const [x, y] = holes.o.map((v) => v * PROJECTS(phone)); add([x, y, p.z + 2.6], 0, 0, 0, F, 0.04); gate([x, y, p.z - 1.5], 0, 0, 0, F, 0.04); add([x, y, p.z - 4.6], 0, 0, 0, F, 0.1); out = [x * 0.8, y, p.z - 9]; add(out, turn = 0.05, 0, 0, F + 3) }
    else if (id === 'education') { add([1.6, 4.4, p.z + 2.6], -0.16, -0.3, -0.04, F + 3); out = [0.8, 5.6, p.z - 8]; add(out, 0, -0.22, 0, F + 4) }
    else if (id === 'coding') { const mid = coding.look === 'ticket' || coding.look === 'sentence', x = phone || mid ? 0 : 4.9, y = mid ? (phone ? 1.2 : 0.85) : phone ? 2.6 : 0.15; gate([x, y, p.z + 0.6], 0, 0, 0.04, F + 4, 0.2); out = [x, y, p.z - 8]; add(out, 0, 0, 0, F + 4) }
    const n = place[i + 1], t = STOPS[i + 1], m = mix(out, next, 0.5); m[1] += id === 'education' ? 0 : 0.4; add(m, turn + (n.ry - turn) * 0.6, id === 'education' ? -0.08 : 0, (t.side || -Math.sign(m[0]) || 0) * -0.07, F + 3)
  }
  return flightPath(W, STOP, GATE)
}

// ONE SMOOTH LINE THROUGH ALL POINTS
const STEP = 0.15 // the line is made of steps this long
function flightPath(W, STOP, GATE) {
  // 1. a curve through the points
  const n = W.length, T = [0]; for (let i = 1; i < n; i++) T.push(T[i - 1] + Math.sqrt(Math.hypot(W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1], W[i][2] - W[i - 1][2])))
  const M = Array.from({ length: 8 }, (_, c) => {
    const d = []; for (let i = 0; i < n - 1; i++) d.push((W[i + 1][c] - W[i][c]) / (T[i + 1] - T[i]))
    return W.map((_, i) => {
      if (i === 0 || i === n - 1) return c < 3 ? d[i ? n - 2 : 0] : 0
      const h = T[i] - T[i - 1], g = T[i + 1] - T[i], a = d[i - 1], b = d[i]
      if (c < 3) return a - (W[i + 1][c] - W[i - 1][c]) / (h + g) + b
      return a * b <= 0 ? 0 : (3 * (h + g)) / ((2 * g + h) / a + (g + 2 * h) / b)
    })
  })
  const point = (t) => {
    let i = 0; while (i < n - 2 && t > T[i + 1]) i++
    const h = T[i + 1] - T[i], x = clamp(0, 1, (t - T[i]) / h), x2 = x * x, x3 = x2 * x
    return M.map((m, c) => (2 * x3 - 3 * x2 + 1) * W[i][c] + (x3 - 2 * x2 + x) * h * m[i] + (-2 * x3 + 3 * x2) * W[i + 1][c] + (x3 - x2) * h * m[i + 1])
  }
  // 2. cut it into small equal steps. MARK remembers which step is a stop
  const P = [], MARK = [0], dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])
  for (let i = 0; i < STOP.length - 1; i++) {
    const t0 = T[STOP[i]], t1 = T[STOP[i + 1]], Q = Array.from({ length: 401 }, (_, k) => point(t0 + ((t1 - t0) * k) / 400)), L = [0]; for (let k = 1; k <= 400; k++) L.push(L[k - 1] + dist(Q[k - 1], Q[k]))
    const steps = Math.round(L[400] / STEP); for (let s = 0, k = 0; s < steps; s++) { const want = (L[400] * s) / steps; while (L[k + 1] < want) k++; const x = (want - L[k]) / (L[k + 1] - L[k]); P.push(Q[k].map((v, c) => v + (Q[k + 1][c] - v) * x)) } MARK.push(P.length)
  }
  P.push(point(T[n - 1])); const END_ = P.length - 1
  // 3. average every step with its neighbours, three times. So a bend or a turn never starts suddenly
  const blur = (c, r) => { for (let pass = 0; pass < 3; pass++) { const a = P.map((p) => p[c]), at = (k) => (k < 0 ? 2 * a[0] - a[-k] : k > END_ ? 2 * a[END_] - a[2 * END_ - k] : a[k]); let s = 0; for (let k = -r; k <= r; k++) s += at(k); for (let k = 0; k <= END_; k++) { P[k][c] = s / (2 * r + 1); s += at(k + r + 1) - at(k - r) } } }
  for (let c = 0; c < 8; c++) blur(c, c < 3 ? 8 : 18)
  // the averaging moved the stops a little. Move them back to their exact places, so every topic stands right in the middle
  const off = MARK.map((k, i) => W[STOP[i]].map((v, c) => v - P[k][c]))
  for (let i = 0; i < MARK.length - 1; i++) for (let k = MARK[i] + (i ? 1 : 0); k <= MARK[i + 1]; k++) { const w = gentle(MARK[i], MARK[i + 1], k); for (let c = 0; c < 8; c++) P[k][c] += off[i][c] + (off[i + 1][c] - off[i][c]) * w }
  // 4. measure it. Near a gate the way counts more, and a turn counts too. So the camera is slower there
  const gates = GATE.map((g) => P.reduce((a, p, k) => (dist(p, W[g]) < dist(P[a], W[g]) ? k : a), 0)), slow = (k) => gates.reduce((a, g) => a + SLOW * Math.exp(-0.5 * Math.pow(((k - g) * STEP) / WIDE, 2)), 1)
  const D = [0]; for (let k = 1; k <= END_; k++) D.push(D[k - 1] + slow(k) * Math.hypot(dist(P[k - 1], P[k]), (P[k][3] - P[k - 1][3]) * 5, (P[k][4] - P[k - 1][4]) * 5))
  const read = (d, out) => { let a = 0, b = END_; while (a < b - 1) { const m = (a + b) >> 1; if (D[m] <= d) a = m; else b = m } const x = (d - D[a]) / (D[b] - D[a]); for (let c = 0; c < 8; c++) out[c] = P[a][c] + (P[b][c] - P[a][c]) * x; return out }
  const leg = (i, q, out = []) => { const a = D[MARK[i]]; return read(a + clamp(0, 1, q) * (D[MARK[i + 1]] - a), out) }
  const path = (u, out = []) => { u = clamp(0, LAST, u); const i = Math.min(LAST - 1, Math.floor(u)), f = u - i, e = soft(f); return leg(i, e + (f - e) * flight.cruise, out) } // x, y, z, yaw, pitch, roll, fov, sway
  path.leg = leg // a place between two stops, 0 to 1
  path.even = (t, out = []) => read(clamp(0, 1, t) * D[END_], out) // a place on the whole line, 0 to 1
  return path
}

// how far the camera still is in front of a stop. 0 = you are passing through it
export const ahead = (i) => { const p = planes[i], q = flight.pos; return (q[0] - p.x) * Math.sin(p.ry) + (q[2] - p.z) * Math.cos(p.ry) }

// how red the world is: white, then the red moment, then white again behind the letter O
export const redness = (u) => smooth(at.projects - 0.5, at.projects - 0.14, u) * (u > at.projects ? smooth(-3.2, 1, ahead(at.projects)) : 1)
