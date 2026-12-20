// The secret: a 20-second game
import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { set } from '../store.js'
import { pop } from './sound.js'
const spot = () => ({ id: Math.random(), x: 8 + Math.random() * 84, y: 24 + Math.random() * 62, r: Math.random() * 360 })
export default function BugRush() {
  const [left, setLeft] = useState(0), [score, setScore] = useState(0), [best, setBest] = useState(0), [bugs, setBugs] = useState([]), btn = useRef(), on = left > 0
  useEffect(() => btn.current?.focus(), [on])
  useEffect(() => { if (!on) return; const a = setInterval(() => setLeft((l) => Math.max(0, +(l - 0.1).toFixed(1))), 100), b = setInterval(() => setBugs((x) => [...x.slice(-6), spot()]), 560); return () => { clearInterval(a); clearInterval(b); setBugs([]) } }, [on])
  useEffect(() => { if (!on && score) setBest((b) => Math.max(b, score)) }, [on])
  const play = () => { setScore(0); setBugs([spot(), spot(), spot()]); setLeft(20) }
  return (
    <motion.div role="dialog" aria-modal="true" aria-label="Bug rush" initial={{ clipPath: 'circle(0% at 50% 50%)' }} animate={{ clipPath: 'circle(120% at 50% 50%)' }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: [0.6, 0, 0.2, 1] }} className="tone-red fixed inset-0 z-[70] overflow-hidden bg-[#dd2f18] text-white">
      <div className="flex items-center justify-between gap-3 px-[4.4vw] py-5 text-[20px] font-[680] max-md:py-3 max-md:text-[16.500px]"><span>{on ? `${left.toFixed(1)} s` : 'Secret'}</span><span>Fixed {score}</span><button onClick={() => set({ secret: false })} className="min-h-11 underline underline-offset-4">Back<span className="max-md:hidden"> to the flight</span></button></div>
      {on ? bugs.map((b) => <button key={b.id} aria-label="Fix this bug" onPointerDown={() => { pop(); setScore((s) => s + 1); setBugs((x) => [...x.filter((y) => y.id !== b.id), spot()]) }} className="absolute size-[92px] -translate-1/2" style={{ left: `${b.x}%`, top: `${b.y}%` }}><svg viewBox="0 0 100 100" className="size-full animate-[spin_5s_linear_infinite]" style={{ rotate: `${b.r}deg` }}><g stroke="#141414" strokeWidth="6" strokeLinecap="round"><path d="M22 34 8 24M20 52H5M22 70 8 80M78 34l14-10M80 52h15M78 70l14 10" /></g><ellipse cx="50" cy="56" rx="30" ry="36" fill="#fff" /><circle cx="50" cy="20" r="15" fill="#141414" /><path d="M50 24v68" stroke="#141414" strokeWidth="5" /><g fill="#141414"><circle cx="37" cy="46" r="6" /><circle cx="63" cy="46" r="6" /><circle cx="36" cy="68" r="6" /><circle cx="64" cy="68" r="6" /></g></svg></button>)
        : <div className="grid h-[calc(100%-110px)] place-content-center justify-items-center px-6 text-center"><h2 className="big text-[min(15vw,28vh)]">{score ? `${score} fixed` : 'Bug rush'}</h2><p className="mt-5 max-w-[520px] text-[21px] leading-snug">{score ? `Your best is ${Math.max(best, score)}.` : 'You fixed all five bugs on this website. Now fix as many as you can in 20 seconds.'}</p><button ref={btn} onClick={play} className="btn mt-7">{score ? 'Play again' : 'Start'}</button></div>}
    </motion.div>
  )
}
