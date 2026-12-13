import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { StationShell } from './components/StationShell'
import HomePage from './pages/HomePage'

const WorkPage = lazy(() => import('./pages/WorkPage'))
const TechPage = lazy(() => import('./pages/TechPage'))
const CaseStudy = lazy(() => import('./pages/CaseStudy'))
const BrandingPage = lazy(() => import('./pages/BrandingPage'))
const BrandCase = lazy(() => import('./pages/BrandCase'))
const SideQuestsPage = lazy(() => import('./pages/SideQuestsPage'))
const QuestPlayer = lazy(() => import('./pages/QuestPlayer'))
const DeadAirPage = lazy(() => import('./pages/DeadAirPage'))
const PixelGardenPage = lazy(() => import('./pages/PixelGardenPage'))
const About = lazy(() => import('./pages/About'))
const MemoryLane = lazy(() => import('./pages/MemoryLane'))
const Contact = lazy(() => import('./pages/Contact'))
const NotFound = lazy(() => import('./pages/NotFound'))

const l = (el: ReactNode) => <Suspense fallback={<div className="page mono" aria-busy="true">Tuning…</div>}>{el}</Suspense>

const router = createBrowserRouter([
  {
    element: <StationShell />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/work', element: l(<WorkPage />) },
      { path: '/tech', element: l(<TechPage />) },
      { path: '/tech/:slug', element: l(<CaseStudy />) },
      { path: '/branding', element: l(<BrandingPage />) },
      { path: '/branding/:slug', element: l(<BrandCase />) },
      { path: '/side-quests', element: l(<SideQuestsPage />) },
      { path: '/side-quests/dead-air', element: l(<DeadAirPage />) },
      { path: '/side-quests/pixel-garden', element: l(<PixelGardenPage />) },
      { path: '/side-quests/:slug', element: l(<QuestPlayer />) },
      { path: '/about', element: l(<About />) },
      { path: '/about/walk', element: l(<MemoryLane />) },
      { path: '/contact', element: l(<Contact />) },
      { path: '*', element: l(<NotFound />) },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
