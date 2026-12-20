import Panel from './Panel.jsx'
import { at } from '../flight/path.js'
export default function RedMoment() {
  return (
    <Panel stop={at.projects} id="projects" label="AI projects" className="tone-red flex items-end justify-center px-6 pb-[13vh] low:pb-[46px] text-center text-ink">
      <p className="max-w-[640px] text-balance text-[23px] font-[560] leading-snug tall:text-[max(19px,3.2vw)] low:text-[15px]">Five AI tools for everyday problems. Keep scrolling and fly through the letter O.</p>
    </Panel>
  )
}
