// The simple version: everything on one normal page, no 3D. Good for slow internet and for people in a hurry.
import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { links, profile } from '../content/profile.js'
import { skills, levels } from '../content/skills.js'
import { projects } from '../content/projects.js'
import { education as e } from '../content/education.js'
import { coding as c, total } from '../content/coding.js'
import { set, useSite } from '../store.js'
import { copyEmail, downloadResume } from './actions.js'
import { Down, Out, Sample } from './bits.jsx'
const Part = ({ t, children }) => <section className="grid gap-x-12 gap-y-4 border-t-2 border-ink py-9 md:grid-cols-[230px_1fr]"><h2 className="text-[26px] font-[760] leading-tight tracking-[-.02em]">{t}</h2><div>{children}</div></section>
const LINK = 'inline-flex min-h-11 items-center gap-2 font-[650] underline decoration-red decoration-2 underline-offset-4 hover:decoration-4'
export default function QuickView() {
  const ready = useSite((s) => s.phase === 'ready'), top = useRef()
  useEffect(() => { top.current?.focus(); history.replaceState(null, '', '#quick'); return () => history.replaceState(null, '', location.pathname + location.search) }, [])
  return (
    <motion.div data-own-scroll initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }} transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }} className="fixed inset-0 z-[60] overflow-y-auto bg-paper text-ink">
      <div className="mx-auto max-w-[1020px] px-5 pb-20">
        <div className="flex justify-end py-4"><button ref={top} onClick={() => set({ quick: false })} className="btn line !min-h-11">{ready ? 'Back to the flight' : 'Go to the 3D version'}</button></div>
        <h1 className="big mt-6 text-[clamp(58px,11vw,128px)]">{profile.name}</h1><p className="mt-5 max-w-[620px] text-[21px] leading-snug">{profile.intro}</p>
        <div className="mt-6 mb-12 flex flex-wrap gap-3"><button className="btn" onClick={downloadResume}>Download resume <Down /></button><button className="btn line" onClick={copyEmail}>Copy my email</button></div>
        <Part t="About">{profile.about.text.map((t) => <p key={t} className="mb-3 max-w-[640px] text-[19px]">{t}</p>)}</Part>
        <Part t="Skills">{Object.values(skills).map((g) => <div key={g.name} className="mb-6 last:mb-0"><h3 className="mb-1 text-[20px] font-[700]">{g.name}</h3>{[3, 2, 1].map((l) => { const x = g.list.filter((s) => s.level === l).map((s) => s.n); return x.length > 0 && <p key={l} className="max-w-[680px] text-[18px]"><b>{levels[l]}:</b> {x.join(', ')}</p> })}</div>)}</Part>
        <Part t="AI projects"><ul className="mb-4 grid gap-6 sm:grid-cols-2">{projects.map((p, i) => <li key={p.id}><img src={p.screen} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover" /><p className="mt-3 text-[16px] font-[650] leading-tight text-mute">(Project {i + 1})</p><h3 className="text-[21px] font-[720] leading-tight">{p.name}</h3><p className="text-[17.5px] leading-snug">{p.line}</p><a href={p.code} target="_blank" rel="noopener" className={LINK}>View code <Out /></a></li>)}</ul><Sample>Sample projects</Sample></Part>
        <Part t="Education"><p className="text-[20px] font-[700]">{e.fullDegree}</p><p className="text-[18px]">{e.college}, {e.collegeFull}. {e.years}. {e.marks.label} {e.marks.value} {e.marks.sample && <Sample />}</p>{e.before.map((b) => <p key={b.what} className="mt-2 text-[18px]">{b.what}, {b.when}, {b.marks} {b.sample && <Sample />}</p>)}</Part>
        <Part t={c.site}><p className="text-[18px]"><b>{total} problems solved</b> ({c.solved.easy} easy, {c.solved.medium} medium, {c.solved.hard} hard). Global rank {c.rank.toLocaleString('en')}. Contest rating {c.rating.toLocaleString('en')}. <Sample /></p></Part>
        <Part t="Links"><ul className="flex flex-wrap gap-x-7 gap-y-1 text-[18px]">{links.map((l) => <li key={l.id}><a href={l.url} target="_blank" rel="noopener" className={LINK}>{l.name} <Out /></a></li>)}</ul><div className="mt-3"><Sample>Sample links</Sample></div></Part>
      </div>
    </motion.div>
  )
}
