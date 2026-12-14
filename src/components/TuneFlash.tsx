import { useEffect, useState } from 'react'
import { useStation } from '../lib/station'
import { stationById, type StationId } from '../lib/stations'
import s from './TuneFlash.module.css'

const RESOLVE: Record<StationId, { src?: string; text?: string }> = {
  home: { text: '88.4' },
  tech: { src: '/art/robot.webp?v=2' },
  branding: { src: '/art/tape.webp?v=2' },
  'side-quests': { src: '/art/capsule.webp?v=2' },
  'dead-air': { text: '@' },
}

/** 500 ms in-place tuning flash. Navigation has already happened underneath. */
export function TuneFlash() {
  const { tuneEvent, reducedMotion } = useStation()
  const [shown, setShown] = useState<typeof tuneEvent>(null)

  useEffect(() => {
    if (!tuneEvent || reducedMotion) return
    setShown(tuneEvent)
    const t = window.setTimeout(() => setShown(null), 520)
    return () => window.clearTimeout(t) // a newer tune cancels the stale flash
  }, [tuneEvent, reducedMotion])

  if (!shown) return null
  const st = stationById(shown.station)
  const r = RESOLVE[shown.station]
  return (
    <div className={s.flash} key={shown.id} aria-hidden="true">
      <div className={s.screen}>
        <div className={s.static} />
        <svg className={s.wave} viewBox="0 0 200 60" preserveAspectRatio="none">
          <polyline points="0,30 18,30 26,12 34,48 44,20 52,40 62,8 72,52 82,26 92,34 104,14 114,46 126,22 138,38 150,18 162,42 174,30 200,30" />
        </svg>
        <div className={s.resolve}>{r.src ? <img className="sprite" src={r.src} alt="" width={96} height={96} /> : <span>{r.text}</span>}</div>
      </div>
      <div className={s.label}>
        <span>{st.freq.toFixed(1)} FM</span> {st.label}
      </div>
    </div>
  )
}
