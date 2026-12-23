import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router'
import Home from './Home'
import Index from './Index'
import Project from './Project'
import NotFound from './NotFound'
import { About, OtherWork, Publications } from './Pages'

// Routes as in docs/design/ia.md.
export default function App() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/projects" element={<Index />} />
      <Route path="/projects/:slug" element={<Project />} />
      <Route path="/other-work" element={<OtherWork />} />
      <Route path="/publications" element={<Publications />} />
      <Route path="/about" element={<About />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
