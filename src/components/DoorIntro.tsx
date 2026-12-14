import { useEffect, useState } from 'react'
import s from './DoorIntro.module.css'

const KEY = 'sruthi-fm-intro'
const LENGTH = 3000

/** True when the intro should play: first home visit this session, real visitors only. */
export function shouldPlayIntro() {
  if (typeof window === 'undefined') return false
  const force = new URLSearchParams(location.search).has('intro')
  if (force) return true
  if (navigator.webdriver) return false
  try { return !sessionStorage.getItem(KEY) } catch { return true }
}

/**
 * A three second opening: the studio door with its ON AIR sign, the dial tunes to 88.4,
 * then both doors swing open onto the station. Skippable, and shortened for reduced motion.
 */
export function DoorIntro({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false)
  useEffect(() => {
    try { sessionStorage.setItem(KEY, '1') } catch { /* private mode */ }
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const t = setTimeout(finish, reduced ? 600 : LENGTH)
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finish() }
    addEventListener('keydown', key)
    document.documentElement.style.overflow = 'hidden'
    return () => { clearTimeout(t); removeEventListener('keydown', key); document.documentElement.style.overflow = '' }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  function finish() {
    setLeaving(true)
    setTimeout(onDone, 250)
  }
  return (
    <div className={s.intro} data-leaving={leaving || undefined} role="status" aria-label="Opening Sruthi FM">
      <div className={s.glow} aria-hidden="true" />
      <div className={s.frame} aria-hidden="true">
        <div className={s.sign}><span className={s.bulb} />ON AIR</div>
        <div className={s.inside}>
          <img src="/art/kochi-960.webp?v=2" alt="" className={s.city} />
          <img src="/art/wave-256.webp?v=2" alt="" className={`sprite ${s.host}`} />
        </div>
        <div className={s.door} data-side="l">
          <span className={s.window} />
          <span className={s.plate}>STUDIO</span>
          <span className={s.handle} />
        </div>
        <div className={s.door} data-side="r">
          <span className={s.window} />
          <span className={s.plate}>88.4</span>
          <span className={s.handle} />
        </div>
      </div>
      <div className={s.tuner} aria-hidden="true">
        <div className={s.scale}>
          {['86', '87', '88', '89', '90'].map((n) => <span key={n}>{n}</span>)}
          <i className={s.needle} />
        </div>
        <p className={s.freq}>SRUTHI FM · 88.4</p>
      </div>
      <button type="button" className={s.skip} onClick={finish}>Skip intro</button>
    </div>
  )
}
