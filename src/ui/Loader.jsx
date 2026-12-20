// LOADING SCREEN: a red cursor types DEEKSHITH. Every letter is one real part of the website that has arrived.
// When the word is complete, the camera dives through the hole in the letter D.
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { profile, colours } from '../content/profile.js'
import { beat, flight, set, setCalm, useSite } from '../store.js'
import { loadAll, PARTS } from '../flight/assets.js'

export default function Loader({ onLoaded }) {
  const box = useRef(), cv = useRef(), word = profile.first.toUpperCase(), got = useRef(0), shown = useRef(0), metrics = useRef(null), [slow, setSlow] = useState(false), [failed, setFailed] = useState(false), [pct, setPct] = useState(0), ready = useSite((s) => s.sceneReady), ask = useSite((s) => s.ask), [typed, setTyped] = useState(false)
  useEffect(() => {
    document.getElementById('first')?.remove(); const t = setTimeout(() => setSlow(true), 9000); let last = 0, blink = 0, live = true
    document.fonts.load('900 40px Display', word).then(async () => { const m = await import('../flight/wordSize.js'); metrics.current = m.wordSize }).catch(() => {})
    loadAll(() => { got.current++; setPct(Math.round((got.current / PARTS) * 100)) }).then(onLoaded, () => setFailed(true))
    const draw = (time) => {
      const c = cv.current; if (!c || !live) return; const r = Math.min(devicePixelRatio, 2), W = innerWidth, H = innerHeight; if (c.width !== W * r) { c.width = W * r; c.height = H * r } const g = c.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H)
      const allow = Math.floor((got.current / PARTS) * word.length); if (shown.current < allow && time - last > 0.15 && metrics.current) { shown.current++; last = time; blink = time; if (shown.current === word.length) setTimeout(() => live && setTyped(true), 420) }
      const px = metrics.current ? metrics.current(W, H).px : Math.min(W * 0.2, H * 0.6); g.font = `900 ${px}px Display`; g.fontKerning = 'none'; g.textBaseline = 'alphabetic'
      const full = g.measureText(word), x0 = W / 2 - (full.actualBoundingBoxRight - full.actualBoundingBoxLeft) / 2, y = H / 2 + (full.actualBoundingBoxAscent - full.actualBoundingBoxDescent) / 2, part = word.slice(0, shown.current); g.fillStyle = colours.ink; let x = x0; for (const ch of part) { g.fillText(ch, x, y); x += g.measureText(ch).width }
      const cap = full.actualBoundingBoxAscent; if (shown.current < word.length && (time - blink < 0.35 || Math.floor(time * 2.4) % 2 === 0)) { g.fillStyle = colours.red; g.fillRect(x + px * 0.03, y - cap, px * 0.055, cap) }
    }
    beat.add(draw); return () => { live = false; clearTimeout(t); beat.remove(draw) }
  }, [])
  useEffect(() => { // everything has arrived and the word is complete: dive
    if (!typed || !ready || ask) return; scrollTo(0, 0); set({ phase: 'diving' })
    if (flight.calm) { flight.intro = 1; set({ phase: 'ready' }); return }
    const tl = gsap.timeline(); tl.to(box.current, { opacity: 0, duration: 0.3, ease: 'none' }).to(flight, { intro: 1, duration: 2.9, ease: 'power2.inOut' }, 0.12).add(() => set({ phase: 'ready' }), 2.55) // the dive itself goes on a little longer, so it is not stopped here
  }, [typed, ready, ask])
  return (
    <div ref={box} className="fixed inset-0 z-40 bg-paper" role="status" aria-label={`Loading, ${pct} percent`}>
      <canvas ref={cv} className="size-full" />
      {ask && typed && ready && <div className="absolute inset-x-0 bottom-[8vh] grid justify-items-center gap-4 px-6 text-center"><p className="text-[19px]">This website is a moving 3D flight. Animations are switched off on this computer.</p><div className="flex flex-wrap justify-center gap-3"><button autoFocus className="btn" onClick={() => setCalm(false)}>Start the full flight</button><button className="btn line" onClick={() => setCalm(true)}>Less motion</button></div></div>}
      {(slow || failed) && !typed && <div className="absolute inset-x-0 bottom-[9vh] grid justify-items-center gap-4 px-6 text-center"><p className="text-[19px]">{failed ? 'The 3D part could not load.' : 'Your internet is a bit slow. The 3D part is still coming.'}</p><button className="btn" onClick={() => set({ quick: true })}>Open the simple version</button></div>}
    </div>
  )
}
