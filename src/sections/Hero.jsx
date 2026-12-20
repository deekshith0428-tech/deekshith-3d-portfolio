import Panel from './Panel.jsx'
import { profile } from '../content/profile.js'
import { go } from '../flight/scroll.js'
import { LAST } from '../flight/path.js'
export default function Hero() {
  return (
    <Panel stop={0} id="home" label="Start" className="col grid place-content-center justify-items-center px-5 text-center">
      <h1 className="big text-[min(15.2vw,28vh)] tall:text-[19.5vw]">{profile.nameLines.map((l) => <span key={l} className="block">{l}</span>)}</h1>
      <p className="mt-[3vh] max-w-[560px] text-[20px] leading-snug">{profile.intro}</p>
      <div className="pointer-events-auto mt-[3.4vh] flex flex-wrap justify-center gap-3"><button className="btn" onClick={() => go(1)}>Start the flight</button><button className="btn line" onClick={() => go(LAST)}>See my resume</button></div>
    </Panel>
  )
}
