import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Sketch-only config. Shares the converted data in sketches/plausible/public (no duplication).
export default defineConfig({
  plugins: [react()],
  publicDir: '../plausible/public',
  cacheDir: '../../node_modules/.vite-unreasonable', // own cache, so sketches can run side by side
})
