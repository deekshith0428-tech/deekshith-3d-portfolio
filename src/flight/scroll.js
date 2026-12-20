// Connects your scroll to the flight, and holds the autopilot and the Space boost
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { beat, clamp, flight, get, set, smooth, useSite } from '../store.js'
import { LAST, redness, soft } from './path.js'
gsap.registerPlugin(ScrollTrigger)

// ONE SCROLL = ONE TOPIC. It does not matter how hard or how long you scroll: the flight always has the same speed,
// it stops at the next topic and waits there for your next scroll. So a topic is never skipped.
const SPEED = 0.58 // how fast it flies, in topics per second: 0.5 = one topic in 2 seconds. Bigger = faster
const FOLLOW = 0.26 // how softly the camera follows, in seconds. Bigger = softer, but slower to react
const TOUCH = 40 // how far you must scroll before it flies, in pixels. So a tiny touch does nothing
const STAY = 0.3 // a topic always stands still at least this long, in seconds
export const SCREENS_PER_STOP = 2.4 // how long the page is: screens from one stop to the next

export let lenis = null
export const yOf = (u) => (u / LAST) * (document.documentElement.scrollHeight - innerHeight)
const near = (dt, seconds) => 1 - Math.exp(-dt / (seconds * 1000)) // a soft step that is the same on every screen
const clock = () => performance.now()

// heading: 1 = flying on, -1 = flying back, 0 = standing. target: the topic you fly to. left: when you started. close: since when you can see it. landed: when you arrived
let heading = 0, target = 0, left = 0, close = 0, landed = -1e9, wish = 0, timer = 0, locked = false, arrived = null

// fly to a stop. A far jump flies past the topics in between. lock = a scroll cannot change this flight
export function go(i, { keepAuto, lock = false } = {}) {
  if (!lenis) return
  if (!keepAuto && get().auto) set({ auto: false })
  clearTimeout(timer); timer = wish = 0; left = clock(); locked = lock
  const far = Math.abs(i - flight.u), jump = far > 1.3 && !flight.calm
  flight.aim = jump ? i : -1; flight.from = jump ? Math.round(flight.u) : -1
  heading = Math.sign(i - flight.u) || 1; target = i; close = Infinity
  // to the next topic the camera flies by itself with SPEED, and the scrollbar only moves along. In a far jump the camera follows the scrollbar
  lenis.scrollTo(yOf(i), flight.calm ? { immediate: true, force: true } : { duration: jump ? clamp(2.2, 4.4, 1.8 + far * 0.24) : Math.max(0.2, far / SPEED), easing: jump ? soft : (t) => t, force: true })
  if (!jump) flight.goal = i
  return new Promise((done) => (arrived = done))
}

// Somebody wants to go on (1) or back (-1). began = when this scroll, swipe or key press started
export function step(way, began = clock()) {
  const now = clock(); if (timer || locked) return
  if (heading) { // you are flying: one scroll is one topic, so the rest of it is ignored
    if (way === heading) { if (began > close) wish = way } // you can already see the topic, and want to go on: wait until it stands
    else if (flight.aim < 0 && began > left) go(way > 0 ? Math.ceil(flight.u - 0.02) : Math.floor(flight.u + 0.02)) // you scrolled the other way: turn around
    return
  }
  if (began < close && now - landed < (flight.calm ? 3000 : 1400)) return // still the scroll that brought you here
  const leave = () => { timer = 0; if (lenis?.isStopped !== false) return; const to = way > 0 ? Math.min(LAST, Math.floor(flight.u + 0.02) + 1) : Math.max(0, Math.ceil(flight.u - 0.02) - 1); if (Math.abs(to - flight.u) > 0.01) go(to) }
  const wait = landed + STAY * 1000 - now; if (wait > 0) timer = setTimeout(leave, wait); else leave()
}

export function startScroll(track) {
  const own = (n) => { const e = n?.closest?.('[data-own-scroll]'); return !!e && e.scrollHeight > e.clientHeight + 1 } // a list or a window with its own scroll

  // the mouse wheel and the touchpad. A new scroll starts after a short pause, or when you push again while the old scroll is still fading out
  let side = 0, sum = 0, back = 0, born = 0, last = -1e9, size = 0, pace = 0
  const wheel = (y, time) => {
    const s = Math.sign(y), px = Math.abs(y), v = px / clamp(8, 120, time - last), pause = time - last > 350; if (!s) return
    if (pause || (time - born > 250 && px > 12 && px > size * 2 && v > pace * 2)) { side = s; sum = back = 0; born = time }
    last = time; size += (px - size) * (pause ? 1 : 0.25); pace += (v - pace) * (pause ? 1 : 0.25)
    if (s === side) { sum += px; back = 0 } else if ((back += px) > TOUCH * 1.5) { side = s; sum = back; back = 0; born = time }
    if (sum > TOUCH) { sum = 0; step(side, born) }
  }
  const virtualScroll = ({ deltaX, deltaY, event: e }) => {
    if (e.type !== 'wheel') return false // fingers: see below
    if (e.ctrlKey || lenis.isStopped || own(e.target)) return true
    if (Math.abs(deltaX) > Math.abs(deltaY)) return false
    if (e.cancelable) e.preventDefault(); wheel(deltaY, e.timeStamp); return false
  }

  // Lenis moves the page. respectReducedMotion is off, because this website asks that question itself (see store.js)
  lenis = new Lenis({ virtualScroll, respectReducedMotion: false, prevent: (n) => !!n.closest?.('[data-own-scroll]') })
  lenis.on('scroll', ScrollTrigger.update)
  const st = ScrollTrigger.create({ trigger: track, start: 'top top', end: 'bottom bottom', onUpdate: (s) => { if (!heading || flight.aim >= 0) flight.goal = s.progress * LAST } })
  let vel = 0, pull = 0, push = 0, dir = 1, was = 0, moved = 0, tall = document.documentElement.scrollHeight, time = 0 // speed of the camera, the speed it wants, strength of the Space key

  // a phone: one swipe = one topic
  let ty = 0, far = 0, used = true, down = 0
  const on = {
    touchstart: (e) => { used = e.touches.length > 1; ty = e.touches[0].clientY; far = 0; down = clock() },
    touchmove: (e) => {
      if (e.touches.length > 1) { used = true; return } // two fingers = zoom
      if (lenis.isStopped || own(e.target)) return
      if (e.cancelable) e.preventDefault(); const y = e.touches[0].clientY; far += ty - y; ty = y
      if (!used && Math.abs(far) > 30) { used = true; step(Math.sign(far), down) }
    },
    pointermove: (e) => { flight.tx = (e.clientX / innerWidth) * 2 - 1; flight.ty = 1 - (e.clientY / innerHeight) * 2 },
    // a new window size: stay at the same topic
    resize: () => {
      const h = document.documentElement.scrollHeight; if (h === tall) return; tall = h; const u = heading ? flight.u : Math.round(flight.goal)
      lenis.resize(); ScrollTrigger.refresh(); lenis.scrollTo(yOf(u), { immediate: true, force: true }); if (heading) { const a = arrived; go(target, { keepAuto: true, lock: locked }); arrived = a } else flight.goal = u
    },
  }
  for (const k in on) addEventListener(k, on[k], { passive: k !== 'touchmove' })

  const tick = (now, dt) => {
    lenis.raf((time += dt)); const t = dt / 1000, s = get()
    // Space: fly as long as you hold the key, then on to the next topic
    if (flight.boost) { push += (1 - push) * near(dt, 0.23); heading = 1; target = LAST; close = Infinity; flight.aim = flight.from = -1; const g = Math.min(LAST, flight.goal + t * 1.25 * push); lenis.scrollTo(yOf(g), { immediate: true, force: true }); flight.goal = g }
    else if (push) { const k = Math.min(LAST, Math.ceil(flight.u + 0.1 + 0.5 * push)); push = 0; go(k) }
    else if (lenis.isScrolling === 'smooth' && (!heading || flight.aim >= 0)) flight.goal = (lenis.animatedScroll / lenis.limit) * LAST // the exact place, not rounded to whole pixels

    // the camera follows like a soft spring: its speed never jumps, so every start and every stop is gentle
    if (flight.calm || flight.intro === 0) { flight.u = flight.goal; vel = pull = 0 } else {
      const free = flight.aim >= 0 || flight.boost, gap = flight.goal - flight.u, top = free ? 99 : SPEED + (heading ? 0 : 1.2 * Math.max(0, Math.abs(gap) - 1)), want = clamp(-top, top, gap / FOLLOW) // it only hurries when you pull the scrollbar far away
      const ease = Math.max(top, Math.abs(vel)) * 3.6 * t; pull = free ? want : pull + clamp(-ease, ease, want - pull) // it takes a quarter of a second to get fast, half a second to turn around
      const k = 2 / FOLLOW, x = k * t, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), off = -pull * FOLLOW, to = flight.u - off, m = (vel + k * off) * t; vel = (vel - k * m) * e; flight.u = to + (off + m) * e
    }
    flight.v = vel / 60

    // did you arrive?
    if (heading && close === Infinity && Math.abs(target - flight.u) < 0.15) close = clock()
    if (heading && !flight.boost && lenis.isScrolling !== 'smooth' && Math.abs(flight.goal - flight.u) < 0.01) {
      heading = 0; locked = false; landed = clock(); if (Math.abs(lenis.animatedScroll - yOf(flight.goal)) > 2) lenis.scrollTo(yOf(flight.goal), { immediate: true, force: true })
      if (Math.abs(target - flight.u) < 0.02) arrived?.(); arrived = null; if (wish) step(wish)
    }
    // it never stays between two topics: after the menu, the scrollbar or a new window size it flies on to the next one
    if (flight.goal !== was) { dir = Math.sign(flight.goal - was); was = flight.goal; moved = now }
    if (!heading && s.phase === 'ready' && !lenis.isStopped && !flight.open && now - moved > 500) { const n = Math.floor(flight.goal + 0.003), f = flight.goal - n; if (f > 0.003) go(dir > 0 ? (f > 0.05 ? n + 1 : n) : f < 0.95 ? n : n + 1, { keepAuto: true }) }

    // cruise: in a far jump the camera flies past the topics without stopping at each one
    const fast = flight.aim >= 0 ? 1 : smooth(0.9, 1.8, Math.abs(vel)); flight.cruise += (fast - flight.cruise) * near(dt, 0.26); if (!fast && flight.cruise < 0.001) flight.cruise = 0
    if (flight.aim >= 0 && Math.abs(flight.u - flight.aim) < 0.0004) { flight.aim = flight.from = -1; flight.cruise = 0 }
    flight.mx += (flight.tx - flight.mx) * near(dt, 0.27); flight.my += (flight.ty - flight.my) * near(dt, 0.27)
    const stop = clamp(0, LAST, Math.round(flight.u)); if (stop !== s.stop) set({ stop }); const red = redness(flight.u) > 0.5; if (red !== s.red) set({ red })
  }
  // One heartbeat for everything that moves: first the scroll, then the texts, then the 3D picture.
  // The time comes from the screen itself, so every step has exactly the right size
  let id = 0, before = 0; const loop = (now) => { id = requestAnimationFrame(loop); const dt = before ? clamp(1, 60, now - before) : 16.7; before = now; flight.dt = dt / 1000; gsap.updateRoot(now / 1000); tick(now, dt); beat.run(now / 1000) }
  gsap.ticker.remove(gsap.updateRoot); id = requestAnimationFrame(loop)

  if (import.meta.env.DEV) window.flight = flight
  window.lenis = lenis
  return () => { cancelAnimationFrame(id); gsap.ticker.add(gsap.updateRoot); clearTimeout(timer); timer = heading = 0; for (const k in on) removeEventListener(k, on[k]); st.kill(); lenis.destroy(); lenis = null }
}

// autopilot: fly, stop, wait, fly again
let run = 0
useSite.subscribe((s, p) => {
  if (s.auto === p.auto) return
  const me = ++run; if (!s.auto) return // it still flies on to the topic in front of you, and stays there
  ;(async () => {
    let i = flight.u > LAST - 0.2 ? 0 : Math.floor(flight.u + 0.05); if (i === 0 && flight.u > 1) await go(0, { keepAuto: true })
    while (me === run && i < LAST) { i++; await go(i, { keepAuto: true }); await new Promise((r) => setTimeout(r, 2600)) }
    if (me === run) set({ auto: false })
  })()
})
const stopAuto = () => get().auto && set({ auto: false })
addEventListener('wheel', stopAuto, { passive: true }); addEventListener('touchmove', stopAuto, { passive: true })
