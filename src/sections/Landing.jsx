// The last stop: the whole resume on one screen, and every link
import { useLayoutEffect, useRef, useState } from 'react'
import Panel from './Panel.jsx'
import ResumeSheet, { A4 } from '../resume/ResumeSheet.jsx'
import { links, profile } from '../content/profile.js'
import { set } from '../store.js'
import { go } from '../flight/scroll.js'
import { copyEmail, downloadResume } from '../ui/actions.js'
import { Down, Out, Sample } from '../ui/bits.jsx'
export default function Landing({ stop }) {
  // how big the resume is: on a phone it fills the place between the menu and the text
  const col = useRef(), [k, setK] = useState(0.2)
  useLayoutEffect(() => {
    const fit = () => { const W = innerWidth, H = innerHeight, tall = W / H <= 0.85, tablet = tall && W >= 600, [w, h] = tall ? [W * (tablet ? 0.6 : 0.5), H - col.current.offsetHeight - (tablet ? 200 : 168)] : [W * 0.42, H - (H <= 480 ? 84 : 188)]; setK(Math.max(0.06, Math.min(w / A4.w, h / A4.h))) }
    fit(); document.fonts.ready.then(() => col.current && fit()); addEventListener('resize', fit); return () => removeEventListener('resize', fit)
  }, [])
  return (
    <Panel stop={stop} deep={12} id="resume" label="Resume and links" className="flex items-center justify-center gap-[min(5vw,84px)] px-[4.4vw] pt-[26px] low:pt-0 tall:flex-col tall:justify-end tall:gap-4 tall:min-[600px]:gap-8 tall:pb-[84px]">
      <button onClick={() => set({ resume: true })} aria-label="Open the resume bigger" className="group pointer-events-auto relative shrink-0 cursor-zoom-in bg-white shadow-[0_26px_60px_-18px_rgb(0_0_0/.42)] transition-transform duration-500 hover:-translate-y-1.5" style={{ width: A4.w * k, height: A4.h * k }}>
        <span className="block origin-top-left text-left" style={{ transform: `scale(${k})`, width: A4.w, height: A4.h }}><ResumeSheet /></span>
      </button>
      <div ref={col} className="col pointer-events-auto w-[min(42vw,660px)] tall:w-full">
        <h2 className="big text-[min(8.2vw,16.500vh)] tall:text-[13vw]">Let’s talk</h2>
        <div className="mt-5 grid grid-cols-2 gap-3 tall:mt-3 tall:gap-2"><button className="btn tall:!px-3" onClick={() => set({ resume: true })}>Open resume</button><button className="btn line tall:!gap-2 tall:!px-3" onClick={downloadResume}>Download PDF <Down /></button></div>
        <ul className="mt-3 grid grid-cols-2 gap-px p-px tall:mt-2 tall:min-[600px]:grid-cols-4 short:grid-cols-3">
          {links.map((l) => <li key={l.id} className="shadow-[0_0_0_1px_var(--color-line)]"><a href={l.url} target="_blank" rel="noopener" className="group flex min-h-[50px] items-center justify-between bg-paper px-4 text-[17px] font-[650] transition-colors hover:bg-red hover:text-on-red focus-visible:bg-red focus-visible:text-on-red tall:min-h-11 tall:px-3 tall:text-[16px] short:px-2 short:text-[14px] max-[359px]:[&_svg]:hidden">{l.name}<span className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"><Out /></span></a></li>)}
        </ul>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 text-[17px] tall:mt-2"><button onClick={copyEmail} className="min-h-11 font-[650] underline decoration-red decoration-2 underline-offset-4 hover:decoration-4">{profile.email}</button><span className="flex items-center gap-4"><Sample>Sample links</Sample><button onClick={() => go(0, { duration: 5 })} className="min-h-11 font-[650] underline decoration-red decoration-2 underline-offset-4 hover:decoration-4">Fly again</button></span></div>
      </div>
    </Panel>
  )
}
