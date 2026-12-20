// Keyboard: Ctrl+K or / opens the menu, Space flies faster, arrow keys go to the next topic, Esc closes
import { useEffect } from 'react'
import { flight, get, set } from '../store.js'
import { LAST } from '../flight/path.js'
import { go, step } from '../flight/scroll.js'
import { closeProject } from './actions.js'
export function useKeys() {
  useEffect(() => {
    const typing = (e) => e.target.closest?.('input, textarea, select, [contenteditable]'), busy = () => { const s = get(); return s.phase !== 'ready' || s.quick || s.page >= 0 || s.resume || s.secret || s.menu }
    const down = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (get().phase === 'ready') set((s) => ({ menu: !s.menu })); return }
      if (e.key === 'Escape') { const s = get(); if (s.menu) set({ menu: false }); else if (s.secret) set({ secret: false }); else if (s.resume) set({ resume: false }); else if (s.page >= 0) closeProject(); return }
      if (typing(e) || e.ctrlKey || e.metaKey || e.altKey || busy()) return
      if (e.key === '/') { e.preventDefault(); set({ menu: true }) }
      else if (e.key === ' ' && !e.target.closest?.('button, a')) { e.preventDefault(); flight.boost = !e.shiftKey }
      else if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key)) { e.preventDefault(); if (!e.repeat) step(1) }
      else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); if (!e.repeat) step(-1) }
      else if (e.key === 'Home') { e.preventDefault(); go(0) } else if (e.key === 'End') { e.preventDefault(); go(LAST) }
    }
    const up = (e) => { if (e.key === ' ') flight.boost = false }, off = () => (flight.boost = false)
    addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', off); return () => { removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', off) }
  }, [])
}
