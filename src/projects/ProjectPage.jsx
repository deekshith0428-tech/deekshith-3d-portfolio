// The full page you land on after diving into a project screen
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { projects } from '../content/projects.js'
import { closeProject } from '../ui/actions.js'
import { beat, flight, smooth } from '../store.js'
import { FIRST_PROJECT } from '../flight/path.js'
import { Out, ProjectNumber, Sample } from '../ui/bits.jsx'
const files = { resume: () => import('./demos/ResumeCheck.jsx'), pdf: () => import('./demos/ChatPdf.jsx'), review: () => import('./demos/CodeReview.jsx'), crop: () => import('./demos/CropDoctor.jsx'), voice: () => import('./demos/VoiceHelper.jsx') }
const demos = Object.fromEntries(Object.entries(files).map(([k, f]) => [k, lazy(f)]))
export const getReady = () => Object.values(files).forEach((f) => f()) // loads every demo while you look at the start, so opening one is instant
export default function ProjectPage({ i }) {
  const p = projects[i], Demo = demos[p.demo], back = useRef(), root = useRef(), [show, setShow] = useState(false), last = i === Math.min(5, projects.length) - 1; useEffect(() => back.current?.focus({ preventScroll: true }), [])
  // tell the camera where the demo stands, and fade the page in while the 3D screen arrives at that place
  useLayoutEffect(() => {
    const e = root.current, d = e.querySelector('.demo').getBoundingClientRect(); flight.spot = { x: d.left, y: d.top, w: d.width }
    const hud = [...document.querySelectorAll('[data-hud]')], f = () => { const o = flight.open; e.style.opacity = smooth(0.88, 0.99, o); hud.forEach((h) => (h.style.opacity = 1 - smooth(0, 0.35, o))); setShow(o > 0.9) }; beat.add(f); f()
    return () => { beat.remove(f); hud.forEach((h) => (h.style.opacity = '')) }
  }, [])
  const item = (n) => ({ initial: { y: 30, opacity: 0 }, animate: show ? { y: 0, opacity: 1 } : { y: 30, opacity: 0 }, transition: { delay: show ? n * 0.08 : 0, duration: show ? 0.7 : 0.3, ease: [0.2, 0.8, 0.2, 1] } })
  return (
    <div ref={root} role="dialog" aria-modal="true" aria-label={p.name} data-own-scroll className="fixed inset-0 z-50 overflow-y-auto bg-paper text-ink" style={{ opacity: 0 }}>
      <div className="mx-auto max-w-[1480px] px-[4.4vw] pb-16">
        <div className="flex items-center justify-between gap-4 py-4"><button ref={back} onClick={() => closeProject()} className="btn line !min-h-11">Back to the flight</button><button onClick={() => closeProject(FIRST_PROJECT + i + 1)} className="min-h-11 text-[17px] font-[650] underline decoration-red decoration-2 underline-offset-4 hover:decoration-4"><span className="md:hidden">Next</span><span className="max-md:hidden">{last ? 'Next: Education' : `Next: ${projects[i + 1].name}`}</span></button></div>
        <motion.div {...item(0)} className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4 pt-2 pb-6"><div><ProjectNumber i={i} className="mb-2 text-[22px] leading-none max-md:text-[19px]" /><h1 className="big text-[clamp(50px,7vw,108px)]">{p.name}</h1></div><p className="max-w-[430px] text-[20px] leading-snug">{p.line}</p></motion.div>
        <div className="demo bg-[#141312]"><div className={`transition-opacity duration-500 ${show ? '' : 'opacity-0'}`}><Suspense fallback={<div className="h-[440px]" />}><Demo /></Suspense></div></div>
        <motion.div {...item(1)} className="grid gap-x-14 gap-y-9 pt-10 md:grid-cols-[1fr_1.25fr_.8fr]">
          <div><h2 className="text-[23px] font-[750] tracking-[-.015em]">The problem</h2><p className="mt-2 text-[18.5px] leading-snug">{p.problem}</p></div>
          <div><h2 className="text-[23px] font-[750] tracking-[-.015em]">How it works</h2><ol className="mt-2 grid list-decimal gap-1.5 pl-6 text-[18.5px] leading-snug marker:font-[750] marker:text-red">{p.steps.map((s) => <li key={s} className="pl-1">{s}</li>)}</ol></div>
          <div><h2 className="text-[23px] font-[750] tracking-[-.015em]">Made with</h2><p className="mt-2 text-[18.5px] leading-snug">{p.made.join(', ')}</p><div className="mt-4 flex flex-wrap items-center gap-3"><a className="btn" href={p.code} target="_blank" rel="noopener">View code <Out /></a>{p.live && <a className="btn line" href={p.live} target="_blank" rel="noopener">Open live <Out /></a>}<Sample>Sample project</Sample></div></div>
        </motion.div>
      </div>
    </div>
  )
}
