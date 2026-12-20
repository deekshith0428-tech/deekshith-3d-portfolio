// Finds the best sentence for a question in the browser (word matching). The full project would add a language model.
import { useEffect, useRef, useState } from 'react'
const PAGES = [
  ['Operating systems, page 1', 'An operating system is the program that manages the computer. It shares the processor, the memory and the disk between all running programs. Examples are Linux, Windows and macOS.'],
  ['Operating systems, page 2', 'A process is a program that is running. Every process has its own memory. A thread is a smaller part of a process, and threads of one process share the same memory.'],
  ['Operating systems, page 3', 'A deadlock happens when two processes wait for each other forever. It needs four conditions: mutual exclusion, hold and wait, no preemption and circular wait. Removing one condition prevents a deadlock.'],
  ['Operating systems, page 4', 'Virtual memory lets a program use more memory than the computer really has. The system keeps some pages on the disk. A page fault happens when a needed page is not in memory yet.'],
  ['Operating systems, page 5', 'Scheduling decides which process runs next. Round robin gives every process a short time, one after another. Shortest job first runs the smallest task first.'],
]
const STOP = new Set('a an the is are was of in on to and or what when how does do did why which who it its for with from by be can you me i tell explain about happens happen'.split(' ')), stem = (w) => w.replace(/(ing|ed|es|s)$/, ''), words = (t) => t.toLowerCase().match(/[a-z]+/g)?.filter((w) => !STOP.has(w)).map(stem) || []
const PARTS = PAGES.flatMap(([, t], p) => t.match(/[^.]+\./g).map((s, i, all) => ({ p, s: s.trim(), next: all[i + 1]?.trim(), w: words(s) }))), df = {}; PARTS.forEach((x) => new Set(x.w).forEach((w) => (df[w] = (df[w] || 0) + 1)))
function answer(q) { const Q = [...new Set(words(q))], best = PARTS.map((x) => ({ x, v: Q.reduce((a, w) => a + (x.w.includes(w) ? Math.log(1 + PARTS.length / df[w]) * (x.w.slice(0, 2).includes(w) ? 1.5 : 1) : 0), 0) / (1 + x.w.length * 0.02) })).sort((a, b) => b.v - a.v)[0]; return best.v > 1 ? best.x : null }
const ASK = ['What is a deadlock?', 'What is a thread?', 'What is a page fault?', 'How does round robin work?']
export default function ChatPdf() {
  const [log, setLog] = useState([{ me: ASK[0], a: answer(ASK[0]) }]), [q, setQ] = useState(''), end = useRef(), last = log.at(-1)?.a, page = last?.p ?? 0
  const ask = (t) => { if (!t.trim()) return; setLog((l) => [...l.slice(-7), { me: t, a: answer(t) }]); setQ('') }; useEffect(() => { end.current.scrollTop = 1e6 }, [log])
  return (
    <div className="grid bg-[#141312] lg:grid-cols-2">
      <div className="p-6"><div className="flex h-full min-h-[400px] flex-col bg-white p-9 text-[#141414]"><p className="text-[16px] text-[#5c584f]">{PAGES[page][0]}</p><p className="mt-5 text-[21px] leading-[1.62]">{PARTS.filter((x) => x.p === page).map((x) => <span key={x.s} className={`transition-colors duration-500 ${last && x.s === last.s ? 'bg-[#dd2f18] text-white [box-decoration-break:clone] px-1 py-0.5' : ''}`}>{x.s} </span>)}</p><p className="mt-auto pt-6 text-right text-[16px]">{page + 1} of {PAGES.length}</p></div></div>
      <div className="flex h-[500px] flex-col p-6 text-white lg:pl-0">
        <div ref={end} data-own-scroll className="flex-1 space-y-3 overflow-y-auto pr-2" aria-live="polite">{log.map((m, i) => <div key={i} className="space-y-3"><p className="ml-auto w-fit max-w-[85%] bg-[#35312d] px-4 py-3 text-[18px]">{m.me}</p><p className="w-fit max-w-[92%] bg-[#dd2f18] px-4 py-3 text-[18px] leading-snug">{m.a ? <>{m.a.s} {m.a.next && m.a.s.length < 70 ? m.a.next : ''} <b>Page {m.a.p + 1}</b></> : 'This is not in the notes, so I will not guess. Try a question about operating systems.'}</p></div>)}</div>
        <div className="mt-4 flex flex-wrap gap-2">{ASK.slice(1).map((t) => <button key={t} onClick={() => ask(t)} className="min-h-11 px-3 text-[16px] font-[600] shadow-[inset_0_0_0_1.5px_#8f8b83] transition-colors hover:bg-white hover:text-[#141414]">{t}</button>)}</div>
        <form onSubmit={(e) => { e.preventDefault(); ask(q) }} className="mt-3 flex"><input aria-label="Your question" className="field min-h-13" placeholder="Ask about these notes" value={q} onChange={(e) => setQ(e.target.value)} /><button className="btn [--ink:#fff] [--paper:#141414]">Ask</button></form>
      </div>
    </div>
  )
}
