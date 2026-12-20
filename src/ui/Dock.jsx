// The small buttons at the bottom left, and the bug counter
import { useShallow } from 'zustand/react/shallow'
import { note, set, useSite } from '../store.js'
export const tools = [
  { k: 'auto', t: 'Autopilot', on: 'The flight plays by itself', off: 'Autopilot off' },
  { k: 'night', t: 'Night' },
  { k: 'sound', t: 'Sound', on: 'Sound on', off: 'Sound off' },
]
export const toggle = (t) => set((s) => { const v = !s[t.k]; if (v ? t.on : t.off) setTimeout(() => note(v ? t.on : t.off)); return { [t.k]: v, menu: false } })
export default function Dock() {
  const s = useSite(useShallow((s) => ({ red: s.red, fixed: s.fixed, ...Object.fromEntries(tools.map((t) => [t.k, s[t.k]])) })))
  return (
    <div data-hud className={`bar fixed inset-x-0 bottom-0 z-20 flex items-end justify-between px-[4.4vw] pb-4 text-ink transition-colors max-md:px-3 max-md:pb-3 low:pb-1 ${s.red ? 'tone-red' : ''} pointer-events-none`}>
      <div className="pointer-events-auto flex flex-wrap max-md:w-full">
        {tools.map((t) => <button key={t.k} aria-pressed={s[t.k]} onClick={(e) => { if (e.detail) e.currentTarget.blur(); toggle(t) }} className={`min-h-11 px-3.5 text-[15.5px] font-[640] transition-colors first:pl-0 hover:text-red max-md:flex-1 max-md:px-1 max-md:text-[14px] ${s[t.k] ? 'text-red underline decoration-[3px] underline-offset-[7px]' : ''}`}>{t.t}</button>)}
      </div>
      <button onClick={() => note(s.fixed.length === 5 ? 'All fixed. Nice work.' : 'Little red bugs hide on the way. Click them to fix them.')} className="pointer-events-auto flex min-h-11 items-center gap-2.5 text-[15.5px] font-[640] max-md:hidden">Bugs fixed {s.fixed.length} of 5<span className="flex gap-1">{[0, 1, 2, 3, 4].map((i) => <i key={i} className={`h-3.5 w-1.5 ${i < s.fixed.length ? 'bg-red' : 'bg-line'}`} />)}</span></button>
    </div>
  )
}
