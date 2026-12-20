// The resume as a page you can read on the website. The words come from src/content/resume.js
import { SAMPLE } from '../content/profile.js'
import { resume as r } from '../content/resume.js'
export const A4 = { w: 794, h: 1123 }
const Head = ({ children }) => <h3 className="mt-[17px] mb-[7px] border-b-[1.5px] border-[#141414] pb-[3px] text-[16.5px] font-[760] leading-none">{children}</h3>
export default function ResumeSheet() {
  return (
    <article className="relative bg-white px-[54px] pt-[46px] text-[13.6px] font-[440] leading-[1.42] text-[#141414]" style={{ width: A4.w, height: A4.h }}>
      <h2 className="text-[34px] font-[780] leading-none tracking-[-.02em]">{r.name}</h2>
      <p className="mt-[7px] text-[16px] font-[600]">{r.title}</p>
      <p className="mt-[5px]">{r.contact.join('  |  ')}</p>
      <Head>Summary</Head><p>{r.summary}</p>
      <Head>Skills</Head>{r.skills.map(([a, b]) => <p key={a}><b>{a}:</b> {b.join(', ')}</p>)}
      <Head>Projects</Head>{r.projects.map((p) => <div key={p.name} className="mb-[7px]"><p><b>{p.name}</b> ({p.made.join(', ')})</p><ul className="ml-[15px] list-disc">{p.points.map((t) => <li key={t}>{t}</li>)}</ul></div>)}
      <Head>Education</Head>{r.education.map((e) => <div key={e.what} className="mb-[3px]"><p className="flex justify-between"><b>{e.what}</b><span>{e.when}</span></p><p>{[e.where, e.note].filter(Boolean).join('. ')}</p></div>)}
      <Head>Achievements</Head><ul className="ml-[15px] list-disc">{r.achievements.map((t) => <li key={t}>{t}</li>)}</ul>
      {SAMPLE && <p className="absolute bottom-[22px] left-[54px] text-[12px] text-[#b3200d]">Sample resume. Change the details before you send it.</p>}
    </article>
  )
}
