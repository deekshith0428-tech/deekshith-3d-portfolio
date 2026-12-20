// A topic that comes from far away, stops in front of you, and flies past when you scroll on
import { useEffect, useRef } from 'react'
import { beat, flight, gentle, smooth } from '../store.js'
import { LAST, ahead } from '../flight/path.js'

// deep: this topic is a thing in the world. It starts small and far away, and grows exactly as fast as the camera comes closer
export default function Panel({ stop, id, from = 0, deep = 0, className = '', children, label }) {
  const ref = useRef()
  useEffect(() => {
    const e = ref.current; let was = null
    const f = () => {
      // 2 = you can see it. 1 = ready but still invisible: the browser draws the text while the camera stands at the topic before, not during the flight. 0 = off
      const d = flight.u - stop, far = Math.abs(d), now = far < (deep ? 0.6 : 0.4) && flight.intro > 0.8 ? 2 : far < 1.05 ? 1 : 0
      if (now !== was) { was = now; e.style.visibility = now ? 'visible' : 'hidden'; if (now < 2) { e.inert = true; e.style.opacity = 0.001; e.style.transform = flight.calm ? '' : 'scale(0.82)' } } if (now < 2) return
      const a = stop === 0 ? smooth(0.82, 1, flight.intro) : deep ? gentle(-0.58, -0.24, d) : gentle(-0.39, -0.08, d), gone = stop === LAST ? 0 : gentle(0.02, 0.2, d), b = stop === LAST ? 0 : gentle(0.02, 0.36, d), pass = flight.aim === stop || flight.from === stop ? 0 : smooth(0.2, 0.7, flight.cruise), o = (flight.open > 0 ? 1 - Math.min(1, flight.open * 2.5) : 1) * a * (1 - gone) * (1 - pass) // pass: you fly past this topic without stopping
      e.style.opacity = o; e.style.transform = flight.calm ? '' : `translate3d(${from * (70 * (1 - a) + 260 * b)}px, 0, 0) scale(${(deep ? deep / Math.max(deep, ahead(stop)) : 0.82 + 0.18 * a) * (1 + b * 0.8)})`; e.inert = o < 0.6
    }
    beat.add(f); f(); return () => beat.remove(f)
  }, [stop, from, deep])
  return <section ref={ref} id={id} aria-label={label} className={`pointer-events-none fixed inset-0 z-10 will-change-transform ${className}`} style={{ visibility: 'hidden' }}>{children}</section>
}
