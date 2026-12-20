// Where you are on the route. Click a mark to fly there.
import { useEffect, useRef } from 'react'
import { beat, flight, useSite } from '../store.js'
import { STOPS, LAST, at } from '../flight/path.js'
import { go } from '../flight/scroll.js'
export default function FlightMap() {
  const stop = useSite((s) => s.stop), red = useSite((s) => s.red), dot = useRef()
  useEffect(() => { const f = () => { dot.current.style.transform = `translateY(${(flight.u / LAST) * 264}px)` }; beat.add(f); return () => beat.remove(f) }, [])
  return (
    <nav data-hud aria-label="Flight map" className={`fixed right-[1.15vw] top-1/2 z-20 h-[264px] w-6 -translate-y-1/2 text-ink max-lg:hidden ${red ? 'tone-red' : ''}`}>
      <i className="absolute left-1/2 top-0 h-full w-[2px] -translate-x-1/2 bg-line" /><i ref={dot} className="absolute left-1/2 -ml-[5px] -mt-[9px] h-[18px] w-[10px] bg-red" />
      {STOPS.map((s, i) => <button key={s.id} onClick={() => go(i)} aria-label={`Fly to ${s.name}`} aria-current={stop === i ? 'true' : undefined} className="group absolute left-0 h-6 w-6 -translate-y-1/2" style={{ top: `${(i / LAST) * 100}%` }}><i className={`absolute left-1/2 top-1/2 h-[2px] -translate-x-1/2 -translate-y-1/2 bg-ink transition-[width] ${stop === i ? 'w-0' : 'w-2.5 group-hover:w-5'}`} /><span className="pointer-events-none absolute right-7 top-1/2 -translate-y-1/2 whitespace-nowrap bg-ink px-2.5 py-1.5 text-[15px] font-[620] leading-none text-paper opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">{s.name}</span></button>)}
    </nav>
  )
}
