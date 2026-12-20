// LeetCode as one big sentence. It flies in, the numbers count up, and when you scroll on
// the words open up from the middle and you fly through. Change the sentence in src/content/coding.js
import { useEffect, useRef } from 'react'
import { coding as c, total } from '../content/coding.js'
import { beat, flight, gentle, smooth } from '../store.js'
import { Out, Sample } from '../ui/bits.jsx'

const VALUES = { solved: total, rating: c.rating, rank: c.rank }, n = (x) => x.toLocaleString('en')
const WORDS = c.sentence.trim().split(/\s+/).map((w) => { const m = w.match(/^(.*)\{(\w+)\}(.*)$/); return m && VALUES[m[2]] !== undefined ? { before: m[1], value: VALUES[m[2]], after: m[3] } : { text: w } })
const PLAIN = c.sentence.replace(/\{(\w+)\}/g, (a, k) => (VALUES[k] !== undefined ? n(VALUES[k]) : a))

export default function Sentence({ stop }) {
  const root = useRef(), words = useRef([]), digits = useRef([]), foot = useRef(), text = useRef(), spots = useRef([])
  useEffect(() => {
    let was = null
    // how far every word is from the middle of the sentence, so they all move apart without covering each other
    const measure = () => { const t = text.current; spots.current = words.current.map((e) => [e.offsetLeft + e.offsetWidth / 2 - t.offsetWidth / 2, e.offsetTop + e.offsetHeight / 2 - t.offsetHeight / 2]) }
    measure(); const watch = new ResizeObserver(measure); watch.observe(text.current); document.fonts.ready.then(measure)
    const f = () => {
      // the same three steps as in Panel.jsx: 2 = you can see it, 1 = ready but invisible, 0 = off
      const d = flight.u - stop, far = Math.abs(d), now = far < 0.46 && flight.intro >= 1 ? 2 : far < 1.05 ? 1 : 0
      if (now !== was) { was = now; root.current.style.visibility = now ? 'visible' : 'hidden'; if (now < 2) { root.current.inert = true; foot.current.style.opacity = 0.001; words.current.forEach((e) => { e.style.opacity = 0.001; e.style.transform = '' }) } } if (now < 2) return
      root.current.inert = Math.abs(d) > 0.17
      const up = 1 - Math.pow(1 - smooth(-0.34, -0.03, d), 2.4)
      digits.current.forEach((e, i) => { if (!e) return; const t = n(Math.round(WORDS[i].value * (flight.calm ? 1 : up))); if (e.textContent !== t) e.textContent = t })
      const come = gentle(-0.42, -0.06, d), leave = gentle(0.04, 0.38, d), apart = leave * leave, pass = flight.aim === stop || flight.from === stop ? 0 : smooth(0.2, 0.7, flight.cruise), show = smooth(0, 0.55, come) * (1 - smooth(0.55, 0.95, leave)) * (1 - pass), z = -2300 * (1 - come) + 560 * apart
      words.current.forEach((e, i) => { const [x, y] = spots.current[i] || [0, 0]; e.style.opacity = show; e.style.transform = flight.calm ? '' : `translate3d(${x * apart * 0.9}px, ${y * apart * 3.2}px, ${z}px)` })
      const a = gentle(-0.22, -0.03, d), b = gentle(0.03, 0.15, d); foot.current.style.opacity = a * (1 - b) * (1 - pass); foot.current.style.transform = flight.calm ? '' : `translateY(${(1 - a) * 34 + b * 70}px)`
    }
    beat.add(f); f(); return () => { beat.remove(f); watch.disconnect() }
  }, [stop])
  return (
    <section ref={root} id="coding" aria-label={c.site} className="pointer-events-none fixed inset-0 z-10 flex flex-col items-center justify-center px-[4.4vw] pb-[2vh] text-center" style={{ visibility: 'hidden' }}>
      <h2 className="sr-only">{PLAIN}</h2>
      <p ref={text} aria-hidden="true" className="relative max-w-[95vw] text-[min(7.15vw,15.2vh)] font-[760] leading-[1.05] tracking-[-.045em] tall:text-[min(13vw,8.2vh)] low:text-[min(7.15vw,12.500vh)]" style={{ perspective: 900 }}>
        {WORDS.map((w, i) => [i > 0 && ' ', (
          <span key={i} ref={(e) => (words.current[i] = e)} className="inline-block will-change-transform">
            {w.text ?? <>{w.before}<span className="inline-grid text-red"><span className="invisible col-start-1 row-start-1">{n(w.value)}</span><span ref={(e) => (digits.current[i] = e)} className="col-start-1 row-start-1">0</span></span>{w.after}</>}
          </span>
        )])}
      </p>
      <div ref={foot} className="pointer-events-auto mt-[5.5vh] grid justify-items-center gap-3 tall:min-[600px]:[zoom:1.3] low:[zoom:.62]"><a className="btn !min-h-[58px] !px-7 !text-[19px]" href={c.url} target="_blank" rel="noopener">Open {c.site} profile <Out /></a><Sample>Sample numbers</Sample></div>
    </section>
  )
}
