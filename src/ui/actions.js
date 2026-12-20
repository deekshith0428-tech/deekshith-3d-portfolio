// What the buttons do
import gsap from 'gsap'
import { projects } from '../content/projects.js'
import { links, profile } from '../content/profile.js'
import { flight, get, note, set } from '../store.js'
import { FIRST_PROJECT } from '../flight/path.js'
import { go, lenis } from '../flight/scroll.js'
import { pop } from './sound.js'

// "Open project": the camera glides until the 3D screen stands exactly where the demo stands on the project page. Meanwhile the page fades in over it.
export async function openProject(i) {
  if (get().page >= 0) return; const stop = FIRST_PROJECT + i; set({ auto: false, menu: false, quick: false }); if (get().phase !== 'ready') { flight.open = 1; return set({ page: i, landed: true }) }
  if (Math.abs(flight.u - stop) > 0.04) { await go(stop, { lock: true }); await new Promise((r) => setTimeout(r, 80)) }
  lenis.stop(); flight.openAt = stop; flight.spot = null; set({ page: i }) // the page is built now, but you cannot see it yet
  gsap.to(flight, { open: 1, duration: flight.calm ? 0.01 : 1.3, delay: flight.calm ? 0 : 0.06, ease: 'sine.inOut', overwrite: true, onComplete: () => set({ landed: true }) })
}
export function closeProject(next) {
  let out = false; const leave = () => { if (out) return; out = true; set({ page: -1 }); lenis?.start(); if (next !== undefined) go(next) }
  set({ landed: false }); gsap.to(flight, { open: 0, duration: flight.calm ? 0.01 : 1.2, ease: 'sine.inOut', overwrite: true, onUpdate: () => flight.open < 0.03 && leave(), onComplete: leave })
}
export function fixBug(id) {
  const fixed = [...new Set([...get().fixed, id])]; if (fixed.length === get().fixed.length) return
  set({ fixed }); pop(); note(fixed.length < 5 ? `Bug fixed. ${fixed.length} of 5` : 'All 5 bugs fixed. You found the secret.'); if (fixed.length === 5) setTimeout(() => set({ secret: true, note: '' }), 1300)
}
export async function copyEmail() { try { await navigator.clipboard.writeText(profile.email); note(`Copied ${profile.email}`) } catch { note(profile.email) } }
export const openLink = (id) => { const l = links.find((x) => x.id === id); if (l) window.open(l.url, '_blank', 'noopener') ; return l }
export async function downloadResume() { note('Making your PDF'); const m = await import('../resume/makePdf.js'); await m.savePdf(); note('Resume downloaded') }
