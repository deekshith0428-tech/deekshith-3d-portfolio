import { profile } from '../content/profile.js'
import { set, useSite } from '../store.js'
import { at } from '../flight/path.js'
import { go } from '../flight/scroll.js'
const L = [['About', at.about], ['Skills', at.skills], ['Projects', at.projects], ['Education', at.education], ['LeetCode', at.coding], ['Resume', at.resume]]
export default function Nav() {
  const stop = useSite((s) => s.stop), red = useSite((s) => s.red), here = (i) => (i === at.projects ? stop >= i && stop < at.education : stop === i)
  return (
    <header data-hud className={`bar pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between px-[4.4vw] py-4 text-ink transition-colors max-md:px-4 max-md:py-2 low:py-1 ${red ? 'tone-red' : ''}`}>
      <button onClick={() => go(0)} className="pointer-events-auto min-h-11 text-[18px] font-[760] tracking-[-.01em]">{profile.first}</button>
      <nav aria-label="Topics" className="pointer-events-auto flex items-center gap-7 text-[16px] font-[620]">
        {L.map(([t, i]) => <button key={t} onClick={() => go(i)} aria-current={here(i) ? 'true' : undefined} className="group relative min-h-11 max-lg:hidden">{t}<i className={`absolute inset-x-0 bottom-2 h-[2.5px] bg-red transition-transform duration-300 ${here(i) ? 'scale-x-100' : 'origin-right scale-x-0 group-hover:origin-left group-hover:scale-x-100'}`} /></button>)}
        <button onClick={() => set({ menu: true })} aria-label="Open the menu" className="min-h-10 px-3 text-[15px] font-[680] shadow-[inset_0_0_0_2px_var(--ink)] transition-colors hover:bg-ink hover:text-paper"><span className="hidden md:pointer-fine:inline">Ctrl K</span><span className="md:pointer-fine:hidden">Menu</span></button>
      </nav>
    </header>
  )
}
