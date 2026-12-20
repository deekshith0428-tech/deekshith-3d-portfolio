import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { profile } from './src/content/profile.js'

// "npm run build"      -> dist/  (put this folder online)
// "npm run build:one"  -> dist-one/index.html  (one file that opens with a double click)

// Name, text and picture that people see in the browser tab, in Google and when you share the link.
// They come from src/content/profile.js, so you don't write them twice.
const about = () => ({
  name: 'about-this-site',
  transformIndexHtml(html) {
    const safe = (t) => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'), title = safe(`${profile.name.replace(/^\w\.\s*/, '')}, ${profile.role}`), text = safe(`${profile.intro}`), site = profile.site.replace(/\/$/, '')
    const tags = [['og:type', 'website'], ['og:title', title], ['og:description', text], ['og:image', `${site ? site + '/' : './'}share.jpg`], ['og:image:width', '1200'], ['og:image:height', '630'], ...(site ? [['og:url', site]] : [])].map(([p, c]) => `<meta property="${p}" content="${c}" />`).join('\n    ')
    return html.replace('%TITLE%', title).replace('%TEXT%', text).replace('<!-- share -->', `${tags}\n    <meta name="twitter:card" content="summary_large_image" />`)
  },
})

export default defineConfig(({ mode }) => {
  const one = mode === 'one'
  return {
    base: './',
    publicDir: one ? false : 'public',
    assetsInclude: ['**/*.glb'],
    plugins: [react(), tailwindcss(), about(), ...(one ? [viteSingleFile()] : [])],
    build: { target: 'es2022', outDir: one ? 'dist-one' : 'dist', emptyOutDir: true, chunkSizeWarningLimit: 4000, ...(one ? { assetsInlineLimit: 1e9 } : {}) },
  }
})
