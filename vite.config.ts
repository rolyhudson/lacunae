import react from '@vitejs/plugin-react'
import { existsSync } from 'node:fs'
import { defineConfig } from 'vite'

// GitHub Pages project sites are served from /<repo-name>/.
// Default matches the repo `lacunae`; override with VITE_BASE
// if the repo is renamed or a custom domain is used ('/').
const base = process.env.VITE_BASE ?? '/lacunae/'

// Page images stay gitignored until the 5.4 imagery review, so CI has none. Galleries render only when the
// optimised files exist at build time (locally after `npm run images`); the committed manifest alone is not enough.
const imagesPublished = existsSync(new URL('./public/img', import.meta.url))

export default defineConfig({
  base,
  define: { __IMAGES_PUBLISHED__: JSON.stringify(imagesPublished) },
  plugins: [react()],
})
