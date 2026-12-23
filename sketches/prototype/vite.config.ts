import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// 1.6 prototype: the real Lansdowne Road page inside the 1.5 wireframe app (every other route is the
// wireframe), so the zoom-to-page handoff and the menu can be checked for real. public/img is gitignored.
export default defineConfig({
  plugins: [react()],
  cacheDir: '../../node_modules/.vite-prototype',
})
