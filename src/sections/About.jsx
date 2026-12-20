import Panel from './Panel.jsx'
import { profile } from '../content/profile.js'
export default function About() {
  return (
    <Panel stop={1} id="about" from={-1} label="About" className="flex items-center px-[4.4vw] tall:items-end tall:pb-[96px]">
      <div className="col max-w-[min(40vw,760px)] tall:max-w-none"><h2 className="big text-[min(8.2vw,17vh)] tall:text-[15vw]">{profile.about.title}</h2>{profile.about.text.map((t) => <p key={t} className="mt-5 text-[19px] tall:mt-3 tall:text-[16.5px] tall:leading-snug">{t}</p>)}</div>
    </Panel>
  )
}
