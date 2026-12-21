import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages project sites are served from /<repo-name>/.
// Default matches the repo `lacunae`; override with VITE_BASE
// if the repo is renamed or a custom domain is used ('/').
const base = process.env.VITE_BASE ?? '/lacunae/'

export default defineConfig({
  base,
  plugins: [react()],
})
