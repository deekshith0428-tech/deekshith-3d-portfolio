// Soft wind that follows your speed, and small clicks. Off until someone turns it on.
import { useEffect } from 'react'
import { beat, flight, useSite } from '../store.js'
let ctx, wind, filter, master
function start() {
  if (ctx) return ctx.resume()
  ctx = new AudioContext(); master = ctx.createGain(); master.connect(ctx.destination); const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { v = v * 0.97 + (Math.random() * 2 - 1) * 0.12; d[i] = v }
  const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.Q.value = 0.7; wind = ctx.createGain(); wind.gain.value = 0; s.connect(filter).connect(wind).connect(master); s.start()
}
function beep(f, to, len, vol) { if (!ctx || !useSite.getState().sound) return; const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(master); o.start(t); o.stop(t + len) }
export const pop = () => beep(300, 900, 0.16, 0.18)
export const click = () => beep(900, 500, 0.05, 0.06)
export function useSound() {
  const on = useSite((s) => s.sound), stop = useSite((s) => s.stop)
  useEffect(() => { if (!on) { if (master) master.gain.setTargetAtTime(0, ctx.currentTime, 0.1); return } start(); master.gain.setTargetAtTime(1, ctx.currentTime, 0.1); const f = () => { const v = Math.min(1, flight.speed / 42); wind.gain.setTargetAtTime(0.02 + v * 0.5, ctx.currentTime, 0.09); filter.frequency.setTargetAtTime(280 + v * 1300, ctx.currentTime, 0.09) }; beat.add(f); return () => beat.remove(f) }, [on])
  useEffect(() => { click() }, [stop])
}
