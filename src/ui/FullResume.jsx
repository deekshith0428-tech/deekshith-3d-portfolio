import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import ResumeSheet, { A4 } from '../resume/ResumeSheet.jsx'
import { set } from '../store.js'
import { downloadResume } from './actions.js'
import { Down } from './bits.jsx'
export default function FullResume() {
  const [size, setSize] = useState('fit'), [box, setBox] = useState({ w: innerWidth, h: innerHeight }), close = useRef(); useEffect(() => { close.current?.focus(); const f = () => setBox({ w: innerWidth, h: innerHeight }); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  const fit = Math.min((box.h - 108) / A4.h, (box.w - 24) / A4.w), k = size === 'fit' ? fit : Math.min(1.25, (box.w - 24) / A4.w), b = 'btn !min-h-11 max-md:flex-1 max-md:!px-2'
  return (
    <motion.div role="dialog" aria-modal="true" aria-label="Resume" data-own-scroll className="fixed inset-0 z-[70] overflow-y-auto bg-[#3a3835]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 bg-[#141414] px-4 py-2.5 text-white"><b className="text-[18px] max-md:hidden">Resume</b><div className="flex gap-2 [--ink:#fff] [--paper:#141414] max-md:w-full"><button className={`${b} line`} onClick={() => setSize(size === 'fit' ? 'big' : 'fit')}>{size === 'fit' ? 'Bigger' : 'Whole page'}</button><button className={b} onClick={downloadResume}>Download <span className="max-md:hidden"><Down /></span></button><button ref={close} className={`${b} line`} onClick={() => set({ resume: false })}>Close</button></div></div>
      <motion.div initial={{ y: 90, rotateX: 14 }} animate={{ y: 0, rotateX: 0 }} transition={{ type: 'spring', stiffness: 130, damping: 20 }} className="mx-auto my-5 shadow-2xl" style={{ width: A4.w * k, height: A4.h * k, transformPerspective: 1400 }}><div className="origin-top-left transition-transform duration-300" style={{ transform: `scale(${k})` }}><ResumeSheet /></div></motion.div>
    </motion.div>
  )
}
