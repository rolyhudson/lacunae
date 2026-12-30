// The route table, shared by the browser entry (main.tsx) and the prerenderer (entry-server.tsx).
// A data router (createBrowserRouter / createStaticRouter), because view transitions never run on a
// plain <BrowserRouter>. The shell is the layout route (3.2); the pages inside it are filled in 3.3 to 3.5.
//
// Rule for anything routed from here: it must render on the server. Three.js and anything that needs
// `window` loads lazily on the client (see src/viewer), never at module scope.
import type { RouteObject } from 'react-router'
import Home from './pages/Home'
import ProjectIndex from './pages/ProjectIndex'
import { NotFound, OtherWork } from './pages/placeholders'
import About from './pages/About'
import Publications from './pages/Publications'
import ProjectPage from './pages/project/ProjectPage'
import Shell from './shell/Shell'
import { projectBySlug } from './content'

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Shell />,
    children: [
      { index: true, element: <Home />, handle: { landing: true } },
      { path: 'projects', element: <ProjectIndex /> },
      { path: 'projects/:slug', element: <ProjectPage /> },
      { path: 'publications', element: <Publications /> },
      { path: 'other-work', element: <OtherWork /> },
      { path: 'about', element: <About /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]

/** Every URL the prerenderer writes (paths below the base, no trailing slash except "/"). */
export const staticPaths = (slugs: string[]) => [
  '/',
  '/projects',
  '/publications',
  '/other-work',
  '/about',
  ...slugs.map((s) => `/projects/${s}`),
]

/** The <title> for a path below the base (3.6 replaces this with full per-route head tags). */
export function titleFor(path: string): string {
  const p = path.replace(/\/+$/, '') || '/'
  const slug = /^\/projects\/([^/]+)$/.exec(p)?.[1]
  const fixed: Record<string, string> = {
    '/': 'Lacunae',
    '/projects': 'Projects · Lacunae',
    '/publications': 'Publications · Lacunae',
    '/other-work': 'Other work · Lacunae',
    '/about': 'About · Lacunae',
  }
  if (slug) {
    const project = projectBySlug(slug)
    return project ? `${project.title} · Lacunae` : 'Not found · Lacunae'
  }
  return fixed[p] ?? 'Not found · Lacunae'
}
