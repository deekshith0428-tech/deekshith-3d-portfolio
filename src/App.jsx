import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import gsap from 'gsap'
import { useShallow } from 'zustand/react/shallow'
import { colours } from './content/profile.js'
import { flight, get, set, startMotion, useSite } from './store.js'
import { assets } from './flight/assets.js'
import { STOPS, at, FIRST_PROJECT } from './flight/path.js'
import { SCREENS_PER_STOP, startScroll, lenis } from './flight/scroll.js'
import { useKeys } from './ui/useKeys.js'
import { useSound } from './ui/sound.js'
import Loader from './ui/Loader.jsx'
import Nav from './ui/Nav.jsx'
import Dock from './ui/Dock.jsx'
import FlightMap from './ui/FlightMap.jsx'
import Menu from './ui/Menu.jsx'
import Note from './ui/Note.jsx'
import Hero from './sections/Hero.jsx'
import About from './sections/About.jsx'
import Skills from './sections/Skills.jsx'
import RedMoment from './sections/RedMoment.jsx'
import Project from './sections/Project.jsx'
import Education from './sections/Education.jsx'
import Coding from './sections/Coding.jsx'
import Landing from './sections/Landing.jsx'
import { projects } from './content/projects.js'
const ProjectPage = lazy(() => import('./projects/ProjectPage.jsx')), QuickView = lazy(() => import('./ui/QuickView.jsx')), FullResume = lazy(() => import('./ui/FullResume.jsx')), BugRush = lazy(() => import('./ui/BugRush.jsx'))

export default function App() {
  const [loaded, setLoaded] = useState(false), track = useRef(null)
  const { phase, quick, night, menu, page, resume, secret, calm } = useSite(useShallow((s) => ({ phase: s.phase, quick: s.quick, night: s.night, menu: s.menu, page: s.page, resume: s.resume, secret: s.secret, calm: s.calm }))), Flight = loaded && assets.Flight
  useKeys(); useSound()
  useEffect(() => { startMotion(); return startScroll(track.current) }, [])
  useEffect(() => { phase === 'ready' && !quick && !resume && !secret && page < 0 ? lenis?.start() : lenis?.stop() }, [phase, quick, resume, secret, page])
  useEffect(() => { // colours come from content/profile.js
    const r = document.documentElement; r.dataset.theme = night ? 'night' : 'day'; r.style.setProperty('--paper', night ? colours.nightPaper : colours.paper); r.style.setProperty('--ink', night ? colours.nightInk : colours.ink); r.style.setProperty('--red', night ? colours.nightRed : colours.red); gsap.to(flight, { night: night ? 1 : 0, duration: 0.8, ease: 'power2.inOut' })
  }, [night])
  useEffect(() => { if (location.hash === '#quick') set({ quick: true }) }, [])
  useEffect(() => { if (phase !== 'ready') return; const t = setTimeout(() => import('./projects/ProjectPage.jsx').then((m) => m.getReady()), 2500); return () => clearTimeout(t) }, [phase])
  return (
    <MotionConfig reducedMotion={calm ? 'always' : 'never'}>
      {Flight && <Flight />}
      <div ref={track} style={{ height: `${(STOPS.length - 1) * SCREENS_PER_STOP * 100 + 100}vh` }} />
      <main id="flight">
        <Hero /><About /><Skills /><RedMoment />
        {projects.slice(0, 5).map((p, i) => <Project key={p.id} p={p} i={i} stop={FIRST_PROJECT + i} />)}
        <Education stop={at.education} /><Coding stop={at.coding} /><Landing stop={at.resume} />
      </main>
      {phase === 'ready' && <><Nav /><Dock /><FlightMap /></>}
      <AnimatePresence>{menu && <Menu key="menu" />}</AnimatePresence>
      <Suspense fallback={null}>
        <AnimatePresence>{page >= 0 && <ProjectPage key={`page-${page}`} i={page} />}{resume && <FullResume key="resume" />}{secret && <BugRush key="secret" />}{quick && <QuickView key="quick" />}</AnimatePresence>
      </Suspense>
      {phase !== 'ready' && !quick && <Loader onLoaded={() => setLoaded(true)} />}
      <Note />
    </MotionConfig>
  )
}
if (import.meta.env.DEV) Object.assign(window, { site: { get, set } })
