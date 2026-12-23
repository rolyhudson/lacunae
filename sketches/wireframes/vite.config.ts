import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Sketch-only config for the 1.5 wireframes. No public dir: wireframes use placeholders, not model data.
export default defineConfig({
  plugins: [react()],
  publicDir: false,
  cacheDir: '../../node_modules/.vite-wireframes', // own cache, so sketches can run side by side
})
