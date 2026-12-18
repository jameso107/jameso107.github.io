import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import HomePage from './pages/HomePage'
import CaseStudiesPage from './pages/CaseStudiesPage'
import ProcessPage from './pages/ProcessPage'
import ServicesPage from './pages/ServicesPage'
import TeamPage from './pages/TeamPage'
import InsightsPage from './pages/InsightsPage'
import InsightPage from './pages/InsightPage'
import NotFoundPage from './pages/NotFoundPage'
import ScrollToTop from './components/ScrollToTop'
import Analytics from './components/Analytics'
import LaunchShip from './components/brand/LaunchShip'
import ScrollRocket from './components/brand/ScrollRocket'
import PauseOffscreen from './components/PauseOffscreen'

// Router-agnostic tree. The browser wraps it in <BrowserRouter> (below); the
// prerender step wraps it in <StaticRouter> (src/entry-server.jsx).
export function AppRoutes() {
  return (
    <>
      <Analytics />
      <ScrollToTop />
      <LaunchShip />
      <ScrollRocket />
      <PauseOffscreen />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/case-studies" element={<CaseStudiesPage />} />
        <Route path="/process" element={<ProcessPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/team" element={<TeamPage />} />
        {/* Retired page: the build also writes a redirect stub at /careers/ */}
        <Route path="/careers" element={<Navigate to="/" replace />} />
        <Route path="/insights" element={<InsightsPage />} />
        <Route path="/insights/:slug" element={<InsightPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
