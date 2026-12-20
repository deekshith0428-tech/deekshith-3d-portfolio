// Ctrl + K: type to find anything
import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { links } from '../content/profile.js'
import { projects } from '../content/projects.js'
import { get, set } from '../store.js'
import { STOPS } from '../flight/path.js'
import { go, lenis } from '../flight/scroll.js'
import { copyEmail, downloadResume, openLink, openProject } from './actions.js'
import { toggle, tools } from './Dock.jsx'
export default function Menu() {
  const [q, setQ] = useState(''), [i, setI] = useState(0), list = useRef(), input = useRef(), from = useRef(document.activeElement)
  const all = useMemo(() => [
    ...STOPS.filter((s) => s.project === undefined).map((s) => ({ t: s.name, k: 'Fly to', f: () => go(STOPS.indexOf(s)) })), ...projects.slice(0, 5).map((p, n) => ({ t: p.name, k: 'Open project', f: () => openProject(n) })),
    { t: 'Open resume', k: 'Resume', f: () => set({ resume: true }) }, { t: 'Download resume', k: 'Resume', f: downloadResume }, { t: 'Copy my email', k: 'Contact', f: copyEmail },
    ...tools.map((t) => ({ t: t.t, k: 'Switch', f: () => toggle(t) })), { t: 'Simple version', k: 'One page, no 3D', f: () => set({ quick: true }) }, ...links.map((l) => ({ t: l.name, k: 'Opens in a new tab', f: () => openLink(l.id) })),
  ], []), hits = all.filter((a) => (a.t + ' ' + a.k).toLowerCase().includes(q.trim().toLowerCase())), at = Math.max(0, Math.min(i, hits.length - 1))
  const run = (a) => { set({ menu: false }); lenis?.start(); setTimeout(() => a?.f()) }
  useEffect(() => { input.current.focus(); lenis?.stop(); return () => { if (lenis?.isStopped && get().page < 0) lenis.start(); from.current?.focus?.({ preventScroll: true }) } }, [])
  useEffect(() => { list.current?.children[at]?.scrollIntoView({ block: 'nearest' }) }, [at])
  const key = (e) => { const n = hits.length || 1; if (e.key === 'ArrowDown') { e.preventDefault(); setI((at + 1) % n) } else if (e.key === 'ArrowUp') { e.preventDefault(); setI((at - 1 + n) % n) } else if (e.key === 'Enter') { e.preventDefault(); if (hits[at]) run(hits[at]) } else if (e.key === 'Tab') e.preventDefault() }
  return (
    <motion.div className="fixed inset-0 z-[80] flex justify-center bg-black/55 px-4 pt-[13vh]" onPointerDown={(e) => e.target === e.currentTarget && set({ menu: false })} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
      <motion.div role="dialog" aria-modal="true" aria-label="Menu" initial={{ y: -26 }} animate={{ y: 0 }} exit={{ y: -14 }} transition={{ type: 'spring', stiffness: 420, damping: 34 }} className="h-fit w-full max-w-[640px] bg-paper text-ink shadow-2xl">
        <input ref={input} value={q} onChange={(e) => { setQ(e.target.value); setI(0) }} onKeyDown={key} aria-label="Search the menu" placeholder="Where do you want to go?" className="h-[68px] w-full border-b-2 border-ink bg-transparent px-6 text-[22px] font-[560] outline-none placeholder:text-mute" />
        <ul ref={list} data-own-scroll className="max-h-[min(420px,54vh)] overflow-y-auto py-2">{hits.map((a, n) => <li key={a.t + a.k}><button tabIndex={-1} onClick={() => run(a)} onPointerMove={() => n !== at && setI(n)} className={`flex min-h-12 w-full items-center justify-between gap-6 px-6 text-left text-[18px] font-[620] ${n === at ? 'bg-red text-on-red' : ''}`}>{a.t}<span className={`text-[15.5px] font-[480] ${n === at ? '' : 'text-mute'}`}>{a.k}</span></button></li>)}{!hits.length && <li className="px-6 py-4 text-[18px]">Nothing found. Try “resume” or “skills”.</li>}</ul>
      </motion.div>
    </motion.div>
  )
}
