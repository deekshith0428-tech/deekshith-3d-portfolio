// Checks JavaScript with simple rules in the browser. The full project would also ask a language model.
import { useMemo, useState } from 'react'
const START = `function average(marks) {
  var total = 0
  for (let i = 0; i <= marks.length; i++) {
    total = total + marks[i]
  }
  if (marks.length == 0) return 0
  console.log(total)
  return total / marks.length
}

const password = "admin123"

async function load(id) {
  try {
    const res = await fetch("/api/marks/" + id)
    return res.json()
  } catch (e) {}
}`
// test: which line is wrong. why: the reason in simple words. fix: the corrected line
const RULES = [
  { test: /<=\s*[\w.]+\.length/, name: 'Goes one step too far', why: 'The last index is length - 1. With <= the loop also reads one item that does not exist.', fix: (l) => l.replace(/<=(\s*[\w.]+\.length)/, '<$1') },
  { test: /[^=!<>]==[^=]/, name: 'Loose compare', why: '== changes the type before comparing, so "0" == 0 is true. Use === instead.', fix: (l) => l.replace(/([^=!<>])==([^=])/, '$1===$2') },
  { test: /[^!]!=[^=]/, name: 'Loose compare', why: '!= changes the type before comparing. Use !== instead.', fix: (l) => l.replace(/([^!])!=([^=])/, '$1!==$2') },
  { test: /^\s*var\s/, name: 'Old variable', why: 'var leaks out of its block. let stays where you need it.', fix: (l) => l.replace(/var\s/, 'let ') },
  { test: /\b(password|secret|api_?key|token)\b\s*[=:]\s*["'`][^"'`]+["'`]/i, name: 'Secret in the code', why: 'Everyone who sees the code can read it. Keep it in the server settings.', fix: (l) => l.replace(/(["'`])[^"'`]+\1/, 'process.env.PASSWORD') },
  { test: /catch\s*(\(\w*\))?\s*\{\s*\}/, name: 'Hidden error', why: 'If something fails, nobody will ever know. Show or log the error.', fix: (l) => l.replace(/catch\s*(\(\w*\))?\s*\{\s*\}/, 'catch (e) { console.error(e) }') },
  { test: /^\s*console\.log\(/, name: 'Left-over print', why: 'Fine while testing, but remove it before sharing.', fix: () => null },
  { test: /while\s*\(\s*(true|1)\s*\)/, name: 'May never stop', why: 'Make sure there is a break inside, or the page will freeze.' },
  { test: /\beval\s*\(/, name: 'Runs any text as code', why: 'eval lets other people run code on your page. Avoid it.' },
]
export default function CodeReview() {
  const [code, setCode] = useState(START), [sel, setSel] = useState(0), lines = code.split('\n'), found = useMemo(() => lines.flatMap((l, i) => RULES.filter((r) => r.test.test(l)).map((r) => ({ ...r, i }))), [code]), f = found[Math.min(sel, found.length - 1)]
  const fix = (x) => { const n = x.fix(lines[x.i]), L = [...lines]; n === null ? L.splice(x.i, 1) : (L[x.i] = n); setCode(L.join('\n')); setSel(0) }
  const all = () => { let L = [...lines]; for (let g = 0; g < 40; g++) { const i = L.findIndex((l) => RULES.some((r) => r.fix && r.test.test(l))); if (i < 0) break; const r = RULES.find((q) => q.fix && q.test.test(L[i])), n = r.fix(L[i]); n === null ? L.splice(i, 1) : (L[i] = n) } setCode(L.join('\n')) }
  return (
    <div className="grid bg-[#141312] text-white lg:grid-cols-[1.35fr_1fr]">
      <div className="relative overflow-x-auto py-5 font-code text-[16.5px] leading-[25px]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-5">{lines.map((_, i) => { const bad = found.some((x) => x.i === i); return <div key={i} className={`h-[25px] w-full pl-5 ${f?.i === i ? 'bg-[#dd2f18]' : bad ? 'bg-[#5b2018]' : ''}`}><span className={bad ? 'text-white' : 'text-[#8d877b]'}>{i + 1}</span></div> })}</div>
        <textarea aria-label="Code to review" spellCheck="false" wrap="off" value={code} onChange={(e) => setCode(e.target.value)} onClick={(e) => { const n = code.slice(0, e.target.selectionStart).split('\n').length - 1, k = found.findIndex((x) => x.i === n); if (k >= 0) setSel(k) }} className="relative block w-full resize-none bg-transparent pl-[64px] pr-5 text-white caret-white outline-none" style={{ height: Math.max(19, lines.length) * 25 + 4 }} />
      </div>
      <div className="flex flex-col gap-4 bg-[#262321] p-6">
        <p className="text-[25px] font-[740] tracking-[-.02em]" aria-live="polite">{found.length ? `${found.length} ${found.length === 1 ? 'problem' : 'problems'} found` : 'No problems found'}</p>
        <ul data-own-scroll className="max-h-[230px] overflow-y-auto">{found.map((x, k) => <li key={k}><button onClick={() => setSel(k)} aria-pressed={f === x} className={`flex min-h-11 w-full items-center justify-between gap-4 border-b border-[#4a4540] px-3 text-left text-[17px] font-[620] transition-colors ${f === x ? 'bg-[#dd2f18]' : 'hover:bg-[#3a3632]'}`}>{x.name}<span className="font-[450]">line {x.i + 1}</span></button></li>)}</ul>
        {f ? <div><p className="text-[18px] leading-snug">{f.why}</p><div className="mt-4 flex flex-wrap gap-3 [--ink:#fff] [--paper:#141414]">{f.fix && <button className="btn" onClick={() => fix(f)}>Fix this line</button>}<button className="btn line" onClick={all}>Fix everything</button></div></div> : <div><p className="text-[18px] leading-snug">Clean code. Write a new mistake, like <code className="font-code">if (a == b)</code>, and it will be caught.</p><button className="btn mt-4 [--ink:#fff] [--paper:#141414]" onClick={() => setCode(START)}>Start again</button></div>}
        <p className="mt-auto text-[16px] text-[#c9c4b8]">You can type in the code. This small demo uses simple rules on your computer.</p>
      </div>
    </div>
  )
}
