import Panel from './Panel.jsx'
import { skills, levels } from '../content/skills.js'
import { set, useSite } from '../store.js'
import { at } from '../flight/path.js'
const SW = { 3: 'bg-[#1a1918] shadow-[inset_0_0_0_1.5px_#8f8b83]', 2: 'bg-white shadow-[inset_0_0_0_1.5px_#8f8b83]', 1: 'bg-[#bdb9af]' }
export default function Skills() {
  const group = useSite((s) => s.group), skill = useSite((s) => s.skill), list = skills[group].list, s = list[skill] || list[0]
  return (
    <Panel stop={at.skills} id="skills" from={-1} label="Skills" className="flex items-center px-[4.4vw] tall:items-end tall:pb-[96px]">
      <div className="col w-[min(30vw,560px)] tall:w-full">
        <h2 className="big text-[min(8.2vw,17vh)] tall:text-[15vw]">Skills</h2>
        <div className="pointer-events-auto mt-5 flex max-w-[400px]" role="group" aria-label="Skill group">
          {Object.entries(skills).map(([k, g]) => <button key={k} aria-pressed={k === group} onClick={() => set({ group: k, skill: 0 })} className={`min-h-12 flex-1 px-3 text-[16.5px] leading-tight font-[680] transition-colors max-[380px]:px-1 max-[380px]:text-[15px] ${k === group ? 'bg-ink text-paper' : 'shadow-[inset_0_0_0_2px_var(--ink)] hover:bg-line'}`}>{g.name}</button>)}
        </div>
        <div className="mt-6 min-h-[112px] border-t-2 border-ink pt-4 tall:mt-3 tall:min-h-[92px] tall:pt-3" aria-live="polite"><h3 className="text-[25px] font-[740] leading-tight tracking-[-.02em]">{s.n}</h3><p className="mt-1 text-[18px] leading-snug">{s.use}</p></div>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[16px]">{[3, 2, 1].map((l) => <li key={l} className={`flex items-center gap-2 ${s.level === l ? 'font-bold underline decoration-red decoration-[3px] underline-offset-4' : ''}`}><i className={`size-4 ${SW[l]}`} />{levels[l]}</li>)}</ul>
        <p className="mt-4 text-[16px] text-mute tall:hidden">Click a block to see where I use it.</p>
      </div>
    </Panel>
  )
}
