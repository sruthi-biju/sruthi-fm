import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useOpenAsk } from '../lib/ask'
import { useStation } from '../lib/station'
import type { StationId } from '../lib/stations'
import { Rain } from './Rain'
import { Tuner } from './Tuner'
import { site } from '../content'
import s from './StudioScene.module.css'

/** Window lights in kochi.png image coordinates (percent). */
const LIGHTS = [
  [77.6, 41.6], [86.2, 42.6], [89.5, 47.5], [94.4, 47.5], [73.4, 51.6], [80.5, 49.5], [66.8, 50.8], [97.6, 49.2], [36.6, 77.8], [70.2, 79.4],
]

const SCREEN: Record<StationId, { src?: string; label: string }> = {
  home: { label: 'ON AIR' },
  tech: { src: '/art/robot.webp?v=2', label: 'TECH' },
  branding: { src: '/art/tape.webp?v=2', label: 'BRANDING' },
  'side-quests': { src: '/art/capsule.webp?v=2', label: 'SIDE QUESTS' },
  'dead-air': { label: '@' },
}

export function StudioScene() {
  const { animate, play, tune } = useStation()
  const [preview, setPreviewState] = useState<StationId | null>(null)
  const [phase, setPhase] = useState<'idle' | 'wave' | 'icon'>('idle')
  const [catOpen, setCatOpen] = useState(false)
  const openAsk = useOpenAsk()
  const scene = useRef<HTMLDivElement>(null)

  // Waveform first, then resolve to the station's object. Stale previews are cancelled.
  useEffect(() => {
    if (!preview) {
      setPhase('idle')
      return
    }
    setPhase('wave')
    const t = window.setTimeout(() => setPhase('icon'), animate ? 220 : 0)
    return () => window.clearTimeout(t)
  }, [preview, animate])
  const setPreview = useCallback((id: StationId | null) => setPreviewState(id), [])

  // Gentle pointer parallax on fine pointers while motion is on.
  useEffect(() => {
    const el = scene.current
    if (!el || !animate || !matchMedia('(pointer: fine)').matches) return
    let raf = 0
    const on = (e: PointerEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect()
        el.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3))
        el.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3))
      })
    }
    el.addEventListener('pointermove', on)
    return () => {
      el.removeEventListener('pointermove', on)
      cancelAnimationFrame(raf)
      el.style.setProperty('--px', '0')
      el.style.setProperty('--py', '0')
    }
  }, [animate])

  const screen = preview ? SCREEN[preview] : SCREEN.home

  return (
    <section className={s.hero} aria-labelledby="station-title">
      <div className={s.scene} ref={scene} data-animate={animate || undefined}>
        <div className={s.backdrop} aria-hidden="true">
          <img src="/art/kochi.webp?v=2" srcSet="/art/kochi-960.webp?v=2 960w, /art/kochi.webp?v=2 1672w" sizes="(max-width: 760px) 320px, 100vw" width={1672} height={941} alt="" fetchPriority="high" className={s.city} />
          {LIGHTS.map(([x, y], i) => (
            <span key={i} className={s.light} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.7}s` }} />
          ))}
          <div className={`${s.train} ambient`}>
            <img className="sprite" src="/art/metro.webp?v=2" alt="" width={512} height={512} />
            <span className={s.car} />
            <span className={s.car} />
          </div>
        </div>
        <Rain active={animate} className={s.rain} />
        <div className={s.shade} aria-hidden="true" />

        <div className={s.copy}>
          <p className={s.onair}><span className={s.dot} aria-hidden="true" /> On air · 88.4 FM</p>
          <h1 id="station-title" className={s.title}>
            <span className={s.signal} aria-hidden="true">((★))</span>
            Sruthi FM
          </h1>
          <p className={s.name}>Sruthi Biju</p>
          <p className={s.line}>{site.tagline}</p>
          <p className={s.support}>{site.supporting}</p>
          <div className={s.stations}>
            <Link to="/tech" className="btn" onClick={() => tune('tech')} onMouseEnter={() => setPreview('tech')} onMouseLeave={() => setPreview(null)} onFocus={() => setPreview('tech')} onBlur={() => setPreview(null)}>
              <span className="mono">01</span> Tech
            </Link>
            <Link to="/branding" className="btn" onClick={() => tune('branding')} onMouseEnter={() => setPreview('branding')} onMouseLeave={() => setPreview(null)} onFocus={() => setPreview('branding')} onBlur={() => setPreview(null)}>
              <span className="mono">02</span> Branding
            </Link>
          </div>
          <p className={s.more}>
            Or browse <Link to="/work">all work</Link>, the <Link to="/side-quests">side quests</Link>, or <Link to="/side-quests/dead-air" onClick={() => tune('dead-air')}>play Dead Air</Link>.
          </p>
        </div>

        <div className={s.frame} aria-hidden="true">
          <span className={s.beamTop} />
          <span className={s.post} />
          <span className={s.rail} />
          <img className={`sprite ${s.vine}`} src="/art/vine.webp?v=2" alt="" width={512} height={512} loading="lazy" />
        </div>

        <div className={s.studio}>
          <img className={`sprite ${s.host}`} src="/art/sruthi.webp?v=2" width={1000} height={1000} alt="Pixel Sruthi in purple glasses and star headphones, flashing a peace sign from her radio desk" fetchPriority="high" />
          <div className={s.tv} aria-hidden="true">
            <img className="sprite" src="/art/tv.webp?v=2" alt="" width={512} height={512} />
            <div className={s.screen} data-phase={phase}>
              {phase === 'wave' && (
                <svg viewBox="0 0 100 40" preserveAspectRatio="none" className={s.wave}>
                  <polyline points="0,20 10,20 15,8 22,32 28,12 34,28 40,4 47,36 53,16 60,26 68,10 75,30 83,18 90,22 100,20" />
                </svg>
              )}
              {phase === 'icon' && screen.src && <img className="sprite" src={screen.src} alt="" />}
              {(phase === 'idle' || (phase === 'icon' && !screen.src)) && <span className={s.screenText}>{screen.label}</span>}
            </div>
          </div>
          <button type="button" className={`${s.cat} ${s.prop}`} aria-expanded={catOpen} aria-controls="cat-hint" onClick={() => { setCatOpen((o) => !o); play('soft') }}>
            <img className={`sprite ${s.catImg}`} src="/art/sleep.webp?v=2" alt="" width={512} height={512} />
            <span className={s.tip}>Sleeping cat</span>
            <span className="visually-hidden">Wake the sleeping cat for a hint</span>
          </button>
          <div className={s.desk} aria-hidden="true"><span className={s.deskTop} /><span className={s.deskTrim} /></div>
          <Link to="/branding" className={`${s.tapes} ${s.prop}`} onClick={() => tune('branding')}>
            <img className="sprite" src="/art/tape.webp?v=2" alt="" width={512} height={512} />
            <img className="sprite" src="/art/tape.webp?v=2" alt="" width={512} height={512} />
            <span className={s.tip}>Cassette sleeves: Branding</span>
            <span className="visually-hidden">Cassette sleeves, open Branding</span>
          </Link>
          <Link to="/tech" className={`${s.robot} ${s.prop}`} onClick={() => tune('tech')}>
            <img className="sprite" src="/art/robot.webp?v=2" alt="" width={512} height={512} />
            <span className={s.tip}>Robot: Tech</span>
            <span className="visually-hidden">Robot, open Tech</span>
          </Link>
          <img className={`sprite ${s.mixer}`} src="/art/mixer.webp?v=2" alt="" width={512} height={512} aria-hidden="true" />
          <button type="button" className={`${s.mic} ${s.prop}`} onClick={openAsk}>
            <img className="sprite" src="/art/mic.webp?v=2" alt="" width={512} height={512} />
            <span className={s.tip}>Mic: Ask Mini Sruthi</span>
            <span className="visually-hidden">Microphone, ask Mini Sruthi</span>
          </button>
          <img className={`sprite ${s.tea}`} src="/art/tea.webp?v=2" alt="" width={512} height={512} aria-hidden="true" />
        </div>

        <div id="cat-hint" className={s.catHint} hidden={!catOpen} role="status">
          <p>
            <strong>Mrrp.</strong> The station keeps dropping to static on 106.9. Someone should walk the rooftops and fix it.
          </p>
          <Link to="/side-quests/dead-air" className="btn small yellow" onClick={() => tune('dead-air')}>Play Dead Air</Link>
          <button type="button" className={s.hintClose} onClick={() => setCatOpen(false)}>Let the cat sleep</button>
        </div>
      </div>
      <Tuner onPreview={setPreview} />
      <div className={s.mobileBar}>
        <span className="mono">FM 88.4</span>
        <Link to="/side-quests" className={s.mobileLink}>Side quests</Link>
        <button type="button" className="btn small teal" onClick={openAsk}>
          Ask Mini Sruthi
        </button>
      </div>
    </section>
  )
}
