import type { RouteObject } from 'react-router'
import Home from '../../wireframes/src/Home'
import Index from '../../wireframes/src/Index'
import Project from '../../wireframes/src/Project'
import NotFound from '../../wireframes/src/NotFound'
import { About, OtherWork, Publications } from '../../wireframes/src/Pages'
import Lansdowne from './Lansdowne'
import Root from './Root'

// The 1.5 wireframe routes, with the one real page swapped in.
export const routes: RouteObject[] = [
  {
    element: <Root />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/projects', element: <Index /> },
      { path: '/projects/lansdowne-road', element: <Lansdowne /> },
      { path: '/projects/:slug', element: <Project /> },
      { path: '/other-work', element: <OtherWork /> },
      { path: '/publications', element: <Publications /> },
      { path: '/about', element: <About /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]
