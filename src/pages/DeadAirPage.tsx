import { lazy, Suspense } from 'react'
import { useMeta } from '../lib/useMeta'

const DeadAir = lazy(() => import('../components/DeadAir'))

export default function DeadAirPage() {
  useMeta('Dead Air', 'A tiny ASCII rooftop game: walk @ across Kochi’s rooftops and restore three lost radio signals.')
  return (
    <Suspense fallback={<p className="page mono">Tuning in…</p>}>
      <DeadAir />
    </Suspense>
  )
}
