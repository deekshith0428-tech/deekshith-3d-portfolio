// Reads the colours of a leaf photo in the browser. The full project would use a trained image model.
import { useEffect, useRef, useState } from 'react'
const W = 620, H = 440
// three drawn leaves to try
function leaf(g, kind) {
  const R = ((s) => () => ((s = (s * 16807) % 2147483647) / 2147483647))(kind * 7 + 5); g.fillStyle = '#e9e6de'; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, H / 2); g.rotate(-0.42); const shape = () => { g.beginPath(); g.moveTo(-250, 0); g.bezierCurveTo(-150, -190, 120, -175, 258, 0); g.bezierCurveTo(120, 175, -150, 190, -250, 0) }
  shape(); g.save(); g.clip(); const c = kind === 2 ? ['#c9bf3a', '#8fae3a'] : ['#4c9a3f', '#2f7a35'], q = g.createLinearGradient(-250, -120, 250, 120); q.addColorStop(0, c[0]); q.addColorStop(1, c[1]); g.fillStyle = q; g.fillRect(-300, -220, 600, 440)
  if (kind === 2) for (let i = 0; i < 26; i++) { const x = -240 + R() * 480, y = -150 + R() * 300, r = 30 + R() * 60, o = g.createRadialGradient(x, y, 0, x, y, r); o.addColorStop(0, '#e6cf3ee0'); o.addColorStop(1, '#e6cf3e00'); g.fillStyle = o; g.fillRect(x - r, y - r, r * 2, r * 2) }
  if (kind === 1) for (const [x, y, r] of [[-150, -46, 22], [-64, 58, 27], [20, -74, 24], [96, 44, 30], [168, -34, 20], [-96, 8, 13], [44, 104, 14], [-190, 34, 13]]) { g.fillStyle = '#c2a03c'; g.beginPath(); g.arc(x, y, r * 1.35, 0, 7); g.fill(); g.fillStyle = '#6b3f1d'; g.beginPath(); g.ellipse(x, y, r, r * 0.86, R() * 3, 0, 7); g.fill() }
  g.strokeStyle = kind === 2 ? '#f0e7a0' : '#9fd08a'; g.lineCap = 'round'; g.lineWidth = 7; g.beginPath(); g.moveTo(-250, 0); g.lineTo(250, 0); g.stroke(); g.lineWidth = 3; for (let i = -4; i < 5; i++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(i * 48 - 10, 0); g.quadraticCurveTo(i * 48 + 30, s * 60, i * 48 + 76, s * 128); g.stroke() } g.restore(); g.strokeStyle = kind === 2 ? '#8b8a2e' : '#2b6b30'; g.lineWidth = 9; g.beginPath(); g.moveTo(-250, 0); g.quadraticCurveTo(-300, 12, -336, 42); g.stroke(); g.restore()
}
// counts healthy, yellow and brown pixels, and finds where the brown ones are
function read(g) {
  const d = g.getImageData(0, 0, W, H).data; let green = 0, yellow = 0, brown = 0; const cell = {}, S = 20
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { const i = (y * W + x) * 4, r = d[i], gr = d[i + 1], b = d[i + 2], mx = Math.max(r, gr, b), mn = Math.min(r, gr, b), sat = mx ? (mx - mn) / mx : 0; if (sat < 0.28) continue; let h = mx === mn ? 0 : mx === r ? ((gr - b) / (mx - mn)) * 60 : mx === gr ? 120 + ((b - r) / (mx - mn)) * 60 : 240 + ((r - gr) / (mx - mn)) * 60; if (h < 0) h += 360
    if (h >= 72 && h < 175) green++; else if (h >= 46 && h < 72 && mx > 120) yellow++; else if (h >= 8 && h < 46 && mx < 205) { brown++; const k = `${Math.floor(x / S)},${Math.floor(y / S)}`; cell[k] = (cell[k] || 0) + 1 } }
  const all = green + yellow + brown || 1, boxes = [], seen = new Set(), key = Object.keys(cell).filter((k) => cell[k] > 22)
  for (const k of key) { if (seen.has(k)) continue; const st = [k]; seen.add(k); let a = [99, 99, -1, -1]; while (st.length) { const [x, y] = st.pop().split(',').map(Number); a = [Math.min(a[0], x), Math.min(a[1], y), Math.max(a[2], x), Math.max(a[3], y)]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = `${x + dx},${y + dy}`; if (key.includes(n) && !seen.has(n)) { seen.add(n); st.push(n) } } } boxes.push([a[0] * S, a[1] * S, (a[2] - a[0] + 1) * S, (a[3] - a[1] + 1) * S]) }
  return { small: all < 2500, green: green / all, yellow: yellow / all, brown: brown / all, boxes: boxes.sort((p, q) => q[2] * q[3] - p[2] * p[3]).slice(0, 7) }
}
function says(r) {
  if (r.small) return ['No leaf found', 'Use a clear photo of one leaf on a plain background.']; if (r.brown > 0.05) return ['Brown spots', 'This can be a leaf spot disease. Remove the sick leaves, keep the leaves dry and show one to a local crop officer.']
  if (r.yellow > 0.3) return ['Turning yellow', 'The plant may need nitrogen, or it has too much water. Check the soil before adding anything.']; return ['Looks healthy', 'Nothing to worry about. Check again in a week.']
}
const pct = (x) => `${Math.round(x * 100)}%`
export default function CropDoctor() {
  const cv = useRef(), [k, setK] = useState(1), [r, setR] = useState(null), own = useRef()
  const scan = () => { const g = cv.current.getContext('2d', { willReadFrequently: true }), x = read(g); setR(x) }
  useEffect(() => { if (k === 3) return; leaf(cv.current.getContext('2d', { willReadFrequently: true }), k); scan() }, [k])
  const photo = (e) => { const f = e.target.files[0]; if (!f) return; const i = new Image(); i.onload = () => { const g = cv.current.getContext('2d', { willReadFrequently: true }), s = Math.min(W / i.width, H / i.height); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.drawImage(i, (W - i.width * s) / 2, (H - i.height * s) / 2, i.width * s, i.height * s); URL.revokeObjectURL(i.src); setK(3); scan() }; i.src = URL.createObjectURL(f); e.target.value = '' }
  const [name, tip] = r ? says(r) : ['', ''], b = 'min-h-12 px-4 text-[17px] font-[640] transition-colors'
  return (
    <div className="grid bg-[#141312] text-white lg:grid-cols-[1.2fr_1fr]">
      <div className="p-6"><div className="relative overflow-hidden"><canvas ref={cv} width={W} height={H} role="img" aria-label="The leaf being checked" className="block w-full" />{r && !r.small && r.brown > 0.05 && r.boxes.map(([x, y, w, h], i) => <i key={`${k}${i}`} className="absolute border-[3px] border-[#dd2f18] animate-[leafbox_.45s_both]" style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`, width: `${(w / W) * 100}%`, height: `${(h / H) * 100}%`, animationDelay: `${0.15 + i * 0.09}s` }} />)}</div>
        <div className="mt-4 flex flex-wrap gap-2">{[[1, 'Spotted leaf'], [2, 'Yellow leaf'], [0, 'Green leaf']].map(([n, t]) => <button key={n} aria-pressed={k === n} onClick={() => setK(n)} className={`${b} ${k === n ? 'bg-white text-[#141414]' : 'shadow-[inset_0_0_0_1.5px_#8f8b83] hover:bg-[#3a3632]'}`}>{t}</button>)}<button onClick={() => own.current.click()} className={`${b} bg-[#dd2f18] hover:bg-white hover:text-[#141414]`}>Use my photo</button><input ref={own} type="file" accept="image/*" onChange={photo} className="hidden" aria-label="Choose a leaf photo" /></div></div>
      <div className="flex flex-col gap-5 bg-[#262321] p-6" aria-live="polite"><h3 className="big text-[clamp(52px,6vw,92px)]">{name}</h3><p className="text-[19px] leading-snug">{tip}</p>
        {r && !r.small && <ul className="grid gap-3 text-[17.5px]">{[['Green', r.green, '#4c9a3f'], ['Yellow', r.yellow, '#e2c93a'], ['Brown', r.brown, '#8a5426']].map(([n, v, c]) => <li key={n} className="grid grid-cols-[70px_1fr_52px] items-center gap-3"><span>{n}</span><span className="h-4 bg-[#4a4540]"><i className="block h-full transition-[width] duration-700" style={{ width: pct(v), background: c }} /></span><b className="text-right">{pct(v)}</b></li>)}</ul>}
        <p className="mt-auto text-[16px] text-[#c9c4b8]">This small demo only reads colours, so it is not a real diagnosis. Your photo stays on your computer.</p></div>
    </div>
  )
}
