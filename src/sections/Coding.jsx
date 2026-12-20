import Panel from './Panel.jsx'
import Sentence from './Sentence.jsx'
import { coding as c, total } from '../content/coding.js'
import { Out, Sample } from '../ui/bits.jsx'
const n = (x) => x.toLocaleString('en')
export default function Coding({ stop }) {
  if (c.look === 'sentence') return <Sentence stop={stop} />
  const top = Math.max(...c.topics.map((t) => t[1]))
  if (c.look === 'ticket')
    return (
      <Panel stop={stop} id="coding" label={c.site} className="flex items-end justify-center px-[4.4vw] pb-[max(84px,11vh)]">
        <h2 className="sr-only">{`${c.site}: ${total} problems solved, contest rating ${n(c.rating)}, global rank ${n(c.rank)}`}</h2>
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-4"><a className="btn" href={c.url} target="_blank" rel="noopener">Open {c.site} profile <Out /></a><Sample>Sample numbers</Sample></div>
      </Panel>
    )
  return (
    <Panel stop={stop} id="coding" from={-1} label={c.site} className="flex items-center px-[4.4vw] tall:items-end tall:pb-[92px]">
      <div className="w-[min(32vw,470px)] tall:w-full">
        <h2 className="big text-[min(8.2vw,17vh)] tall:text-[15vw]">{c.site}</h2>
        <dl className="mt-4 grid grid-cols-2 border-t-2 border-ink tall:mt-2">{[['Contest rating', n(c.rating)], ['Longest streak', `${c.streak} days`]].map(([a, b], i) => <div key={a} className={`border-b border-line py-2.5 tall:py-1.5 ${i % 2 ? 'border-l pl-4' : ''}`}><dt className="text-[16px] text-mute tall:text-[14.500px]">{a}</dt><dd className="text-[30px] font-[740] leading-tight tracking-[-.025em] tall:text-[21px]">{b}</dd></div>)}</dl>
        <ul className="mt-5 grid gap-2 tall:hidden">{c.topics.slice(0, 5).map(([t, v]) => <li key={t} className="grid grid-cols-[186px_1fr_34px] items-center gap-3 text-[16.500px]"><span>{t}</span><i className="h-2.5 bg-red" style={{ width: `${(v / top) * 100}%` }} /><b className="text-right">{v}</b></li>)}</ul>
        <div className="pointer-events-auto mt-5 flex items-center gap-4 tall:mt-3"><a className="btn" href={c.url} target="_blank" rel="noopener">Open {c.site} profile <Out /></a><Sample>Sample numbers</Sample></div>
      </div>
    </Panel>
  )
}
