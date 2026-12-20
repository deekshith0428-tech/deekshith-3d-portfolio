import Panel from './Panel.jsx'
import { education as e } from '../content/education.js'
import { Sample } from '../ui/bits.jsx'
export default function Education({ stop }) {
  return (
    <Panel stop={stop} id="education" from={-1} label="Education" className="flex items-center px-[4.4vw] tall:items-end tall:pb-[92px]">
      <div className="col w-[min(45vw,880px)] tall:w-full">
        <h2 className="big text-[min(6.6vw,14.500vh)] tall:text-[12.500vw]">{e.degree}</h2>
        <p className="mt-4 text-[20px] font-[650] leading-snug tall:mt-2 tall:text-[16.5px]">{e.college}, {e.collegeFull}</p>
        <dl className="mt-5 grid grid-cols-3 border-y-2 border-ink tall:mt-3">{[[e.now, e.years], [e.marks.value, e.marks.label, e.marks.sample], ['B.Tech', 'Degree']].map(([a, b, s]) => <div key={b} className="border-line py-3 pr-3 not-first:border-l not-first:pl-4 tall:py-2"><dd className="text-[27px] font-[740] leading-tight tracking-[-.02em] tall:text-[19px]">{a}</dd><dt className="mt-.5 text-[16px] text-mute tall:text-[14.5px]">{b} {s && <Sample />}</dt></div>)}</dl>
        <p className="mt-4 text-[17px] leading-snug tall:max-[599px]:hidden"><b>Subjects:</b> {e.subjects.join(', ')}</p>
        <ul className="mt-3 flex flex-wrap gap-x-8 gap-y-1 text-[17px] tall:text-[15.500px]">{e.before.map((b) => <li key={b.what}><b>{b.what}</b>, {b.when}, {b.marks} {b.sample && <Sample />}</li>)}</ul>
      </div>
    </Panel>
  )
}
