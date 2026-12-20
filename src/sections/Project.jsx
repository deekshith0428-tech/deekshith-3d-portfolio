import Panel from './Panel.jsx'
import { openProject } from '../ui/actions.js'
import { Out, ProjectNumber, Sample } from '../ui/bits.jsx'
export default function Project({ p, i, stop }) {
  const right = i % 2 === 0 // the screen is on the left, so the text is on the right
  return (
    <Panel stop={stop} id={p.id} from={right ? 1 : -1} label={p.name} className={`flex items-center px-[4.4vw] tall:items-end tall:pb-[min(96px,11.5vh)] ${right ? 'justify-end' : 'justify-start'}`}>
      <div className="col w-[min(31vw,620px)] tall:w-full">
        <ProjectNumber i={i} className="mb-2 text-[22px] leading-none tall:text-[19px]" />
        <h2 className="big text-[min(6.2vw,13vh)] tall:text-[min(14vw,7.6vh)]">{p.name}</h2>
        <p className="mt-5 text-[20px] leading-snug text-pretty tall:mt-3 tall:text-[17.5px]">{p.line}</p>
        <p className="mt-3 text-[16.5px] text-mute">{p.made.join(', ')} <Sample>Sample project</Sample></p>
        <div className="pointer-events-auto mt-7 flex flex-wrap gap-3 tall:mt-4"><button className="btn" onClick={() => openProject(i)}>Open project</button><a className="btn line" href={p.code} target="_blank" rel="noopener">View code <Out /></a></div>
      </div>
    </Panel>
  )
}
