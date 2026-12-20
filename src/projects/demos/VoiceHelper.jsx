// Telugu voice helper. Uses the speech tools built into the browser (best in Chrome).
import { useEffect, useRef, useState } from 'react'
const SR = window.SpeechRecognition || window.webkitSpeechRecognition
const ASK = ['ఇప్పుడు సమయం ఎంత?', 'ఈ రోజు తేదీ ఎంత?', '12 కి 8 కలిపితే ఎంత?', 'నువ్వు ఎవరు?']
function reply(t) {
  const n = (t.match(/\d+/g) || []).map(Number), d = new Date()
  if (n.length > 1) { const [a, b] = n; if (/కలిపి|కూడి|ప్లస్|\+/.test(t)) return `${a} కి ${b} కలిపితే ${a + b}.`; if (/తీసి|మైనస్|-/.test(t)) return `${a} లో నుండి ${b} తీసివేస్తే ${a - b}.`; if (/గుణి|ఇంటు|[x×*]/i.test(t)) return `${a} ని ${b} తో గుణిస్తే ${a * b}.` }
  if (/సమయం|టైం|టైమ్|గంట/.test(t)) return `ఇప్పుడు సమయం ${d.getHours() % 12 || 12} గంటల ${d.getMinutes()} నిమిషాలు.`
  if (/తేదీ|తారీఖు|రోజు|వారం/.test(t)) return `ఈ రోజు ${new Intl.DateTimeFormat('te-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d)}.`
  if (/ఎవరు|పేరు/.test(t)) return 'నేను తెలుగులో మాట్లాడే సహాయకుడిని.'
  if (/నమస్క|హలో|హాయ్/.test(t)) return 'నమస్కారం! మీకు ఏం కావాలి?'
  return 'క్షమించండి, నాకు అర్థం కాలేదు. సమయం లేదా తేదీ గురించి అడగండి.'
}
export default function VoiceHelper() {
  const [q, setQ] = useState(ASK[0]), [a, setA] = useState(() => reply(ASK[0])), [on, setOn] = useState(false), [info, setInfo] = useState(''), [text, setText] = useState(''), bars = useRef([]), talk = useRef(0), rec = useRef()
  useEffect(() => { let id; const f = (t) => { bars.current.forEach((b, i) => { if (!b) return; const l = performance.now() < talk.current || rec.current ? 1 : 0.16, v = (Math.sin(t / 130 + i * 0.7) * 0.5 + 0.5) * (Math.sin(t / 310 + i * 1.9) * 0.5 + 0.5); b.style.transform = `scaleY(${0.06 + v * l * (1 - Math.abs(i - 27) / 34)})` }); id = requestAnimationFrame(f) }; id = requestAnimationFrame(f); return () => { cancelAnimationFrame(id); rec.current?.abort?.(); window.speechSynthesis?.cancel() } }, [])
  const ask = (t) => { if (!t.trim()) return; setQ(t); const r = reply(t); setA(r); talk.current = performance.now() + 900 + r.length * 75; const s = window.speechSynthesis; if (!s) return; s.cancel(); const v = s.getVoices().find((x) => x.lang.startsWith('te')), u = new SpeechSynthesisUtterance(r); u.lang = 'te-IN'; if (v) u.voice = v; s.speak(u); setInfo(v ? '' : 'This computer has no Telugu voice, so the answer may only be shown as text.') }
  const listen = () => { if (!SR) return setInfo('This browser cannot listen. Try Chrome, or press one of the questions.'); if (on) return rec.current?.stop(); const r = new SR(); r.lang = 'te-IN'; r.interimResults = true; r.onresult = (e) => { const t = e.results[0][0].transcript; setQ(t); if (e.results[0].isFinal) ask(t) }; r.onerror = (e) => setInfo(e.error === 'not-allowed' ? 'The microphone is not allowed. Press one of the questions instead.' : 'I could not hear you. Please try again.'); r.onend = () => { setOn(false); rec.current = null }; rec.current = r; setOn(true); setInfo('Listening. Speak in Telugu.'); r.start() }
  return (
    <div className="bg-[#141312] p-6 text-white">
      <div aria-hidden="true" className="flex h-[150px] items-center justify-between gap-[5px]">{Array.from({ length: 55 }, (_, i) => <i key={i} ref={(e) => (bars.current[i] = e)} className={`h-full flex-1 ${i % 4 ? 'bg-white' : 'bg-[#dd2f18]'}`} style={{ transform: 'scaleY(.06)' }} />)}</div>
      <div className="mt-6 grid gap-x-10 gap-y-4 lg:grid-cols-2" lang="te"><p className="text-[clamp(26px,3vw,42px)] font-[650] leading-[1.35] text-[#c9c4b8]">{q}</p><p aria-live="polite" className="text-[clamp(26px,3vw,42px)] font-[720] leading-[1.35]">{a}</p></div>
      <div className="mt-7 flex flex-wrap gap-2 [--ink:#fff] [--paper:#141414]"><button className="btn" onClick={listen} aria-pressed={on}>{on ? 'Stop listening' : 'Speak in Telugu'}</button>{ASK.map((t) => <button key={t} lang="te" onClick={() => ask(t)} className="min-h-13 px-4 text-[18px] font-[600] shadow-[inset_0_0_0_1.5px_#8f8b83] transition-colors hover:bg-white hover:text-[#141414]">{t}</button>)}</div>
      <form onSubmit={(e) => { e.preventDefault(); ask(text); setText('') }} className="mt-3 flex max-w-[640px]"><input aria-label="Type your question in Telugu" lang="te" className="field" placeholder="లేదా ఇక్కడ రాయండి" value={text} onChange={(e) => setText(e.target.value)} /><button className="btn line [--ink:#fff] [--paper:#141414]">Ask</button></form>
      <p role="status" className="mt-4 min-h-[26px] text-[16px] text-[#c9c4b8]">{info || 'This small demo knows the time, the date and simple maths. When you speak, your browser turns your voice into text.'}</p>
    </div>
  )
}
