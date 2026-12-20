// Size of the loading word for any window. The flat letters and the 3D letters both use it, so they line up exactly.
import json from '../assets/fonts/display.json'
import { profile } from '../content/profile.js'
const em = [...profile.first.toUpperCase()].reduce((a, c) => a + (json.glyphs[c]?.ha || 0), 0) / json.resolution
export const wordSize = (W, H) => { const D = W / H < 0.85 ? 20 : 9, ppu = H / (2 * D * Math.tan((52 * Math.PI) / 360)), size = Math.min((W * 0.86) / ppu / em, (H * 0.62) / ppu / 0.7); return { size, px: size * ppu } }
