import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider, type HydrationState } from 'react-router'
import './index.css'
import { routes } from './routes'

declare global {
  interface Window {
    /** written into <head> by scripts/prerender.mjs */
    __HYDRATION__?: HydrationState
  }
}

// BASE_URL comes from vite `base` (VITE_BASE), so routing follows the Pages path.
const router = createBrowserRouter(routes, { basename: import.meta.env.BASE_URL, hydrationData: window.__HYDRATION__ })
const app = (
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
)

const root = document.getElementById('root')!
// Prerendered pages arrive with markup in #root: hydrate it. The dev server serves an empty root: render.
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
