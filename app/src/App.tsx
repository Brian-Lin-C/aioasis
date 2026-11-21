import { useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import SiteHeader from './components/layout/SiteHeader'
import SiteFooter from './components/layout/SiteFooter'
import RouteMetadata from './components/layout/RouteMetadata'
import LegacyRedirect from './components/layout/LegacyRedirect'
import Home from './pages/Home'
import ResourcesPage from './pages/ResourcesPage'
import ResourceSectionPage from './pages/ResourceSectionPage'
import GlossaryPage from './pages/GlossaryPage'
import ToyPlayPage from './pages/ToyPlayPage'
import GuidePage from './pages/GuidePage'
import ProjectsPage from './pages/ProjectsPage'
import ProjectDetailPage from './pages/ProjectDetailPage'
import NotFound from './pages/NotFound'
import CursorGlow from './components/motion/CursorGlow'

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' })
      return
    }
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: 'auto' })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [pathname, hash])
  return null
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <HashRouter>
        <div className="grain-overlay min-h-screen overflow-x-clip bg-bg text-fg">
          <a
            href="#main-content"
            className="skip-link"
            onClick={(event) => {
              event.preventDefault()
              const main = document.getElementById('main-content')
              main?.focus()
            }}
          >
            跳到主要内容
          </a>
          <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
            <div className="amb amb-a" /><div className="amb amb-b" /><div className="amb amb-c" />
          </div>
          <RouteMetadata />
          <ScrollManager />
          <SiteHeader />
          <CursorGlow />
          <main id="main-content" tabIndex={-1} className="relative z-10">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:slug" element={<ProjectDetailPage />} />
              <Route path="/resources" element={<ResourcesPage />} />
              <Route path="/resources/guides" element={<ResourceSectionPage section="guides" />} />
              <Route path="/resources/tools" element={<ResourceSectionPage section="tools" />} />
              <Route path="/resources/trails" element={<ResourceSectionPage section="trails" />} />
              <Route path="/resources/experiments" element={<ResourceSectionPage section="experiments" />} />
              <Route path="/guides" element={<Navigate to="/resources/guides" replace />} />
              <Route path="/guides/:slug" element={<GuidePage />} />
              <Route path="/glossary/*" element={<GlossaryPage />} />
              <Route path="/toys/:slug" element={<ToyPlayPage />} />
              <Route path="/nav" element={<LegacyRedirect />} />
              <Route path="/trails" element={<LegacyRedirect />} />
              <Route path="/toys" element={<LegacyRedirect />} />
              <Route path="/blog" element={<LegacyRedirect />} />
              <Route path="/blog/:slug" element={<LegacyRedirect />} />
              <Route path="/about" element={<Navigate to="/#about" replace />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <SiteFooter />
        </div>
      </HashRouter>
    </MotionConfig>
  )
}
