import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import '../../../src/design/tokens.css'
import '../../wireframes/src/wf.css'
import './proto.css'
import { routes } from './routes.tsx'

// A data router, not <BrowserRouter>: React Router only runs view transitions (Link viewTransition)
// in data mode. Found in 1.6: the 1.5 wireframes use <BrowserRouter>, so their handoff was a plain cut.
const router = createBrowserRouter(routes, { basename: import.meta.env.BASE_URL })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
