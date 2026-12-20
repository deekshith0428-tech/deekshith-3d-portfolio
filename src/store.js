import { create } from 'zustand'

// Things the buttons and panels need to know about
export const useSite = create(() => ({
  phase: 'loading', // loading -> diving (through the letter D) -> ready
  sceneReady: false,
  stop: 0, // which topic is on the screen
  red: false, // true while the whole world is red
  quick: false, // the simple one-page version
  night: false,
  sound: false,
  auto: false, // autopilot
  menu: false, // Ctrl + K
  page: -1, // open project page, -1 = none
  landed: false, // the project page covers everything, so the 3D world can rest
  resume: false, // resume on the full screen
  secret: false, // opens after all 5 bugs are fixed
  group: 'ai', // skill group
  skill: 0, // selected skill
  fixed: [], // bugs already fixed
  calm: false, // true = less motion
  ask: false, // show the question "full flight or calm"
  note: '', // short message at the bottom
}))
export const set = useSite.setState
export const get = useSite.getState

// Numbers that change on every frame. Kept outside React so scrolling stays smooth.
export const flight = { goal: 0, u: 0, v: 0, intro: 0, open: 0, openAt: -1, spot: null, night: 0, mx: 0, my: 0, tx: 0, ty: 0, boost: false, calm: false, dt: 1 / 60, pos: [0, 0, 9], speed: 0, cruise: 0, lid: 0, path: null, aim: -1, from: -1 }

// The heartbeat. Everything in this list runs once for every picture, right after the scroll has moved (see flight/scroll.js)
const list = new Set()
export const beat = { add: (f) => list.add(f), remove: (f) => list.delete(f), run: (time) => list.forEach((f) => f(time)) } // time in seconds

// People can switch off animations in their computer. We ask them once and remember the answer.
const KEY = 'flight-motion'
const saved = () => { try { return localStorage.getItem(KEY) } catch { return null } }
export const wantsCalm = matchMedia('(prefers-reduced-motion: reduce)').matches
export function setCalm(calm, keep = true) { flight.calm = calm; document.documentElement.toggleAttribute('data-calm', calm); if (keep) try { localStorage.setItem(KEY, calm ? 'calm' : 'full') } catch {} ; set({ calm, ask: false }) }
export function startMotion() { const s = saved(); if (s) setCalm(s === 'calm', false); else if (wantsCalm) set({ ask: true }) }

export const clamp = (a, b, x) => Math.min(b, Math.max(a, x))
export const lerp = (a, b, t) => a + (b - a) * t
export const gentle = (a, b, x) => { const t = clamp(0, 1, (x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10) } // even softer than smooth
export const smooth = (a, b, x) => { const t = clamp(0, 1, (x - a) / (b - a)); return t * t * (3 - 2 * t) }

let timer
export function note(text) { set({ note: text }); clearTimeout(timer); timer = setTimeout(() => set({ note: '' }), 2600) }
