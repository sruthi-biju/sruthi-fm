import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { byCategory, displayTitle, projectPath } from '../content'
import { useMeta } from '../lib/useMeta'
import { useStation } from '../lib/station'
import { ModelCanvas } from '../three/ModelCanvas'
import s from '../three/scenes.module.css'

export default function TechPage() {
  useMeta('01 Tech', 'Robotics, AI and software projects by Sruthi Biju, starting with a humanoid facial robot.')
  const list = byCategory('tech')
  const { reducedMotion, play } = useStation()
  const wrap = useRef<HTMLDivElement>(null)
  const [t, setT] = useState(0)

  // Scroll drives the separation: the stage is sticky inside a taller wrapper.
  useEffect(() => {
    if (reducedMotion) return
    const on = () => {
      const w = wrap.current
      if (!w) return
      const stage = w.firstElementChild as HTMLElement
      const dist = Math.max(1, w.offsetHeight - stage.offsetHeight)
      setT(Math.min(1, Math.max(0, -(w.getBoundingClientRect().top - stickyTop()) / dist)))
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [reducedMotion])

  const seek = (f: number) => {
    if (reducedMotion) { setT(f); return }
    const w = wrap.current!
    const stage = w.firstElementChild as HTMLElement
    const dist = Math.max(1, w.offsetHeight - stage.offsetHeight)
    window.scrollTo({ top: window.scrollY + w.getBoundingClientRect().top - stickyTop() + dist * f, behavior: 'instant' as ScrollBehavior })
    setT(f)
  }

  const head = list.find((p) => p.slug === 'humanoid-robot')
  const pct = Math.round(t * 100)
  return (
    <div className={s.full}>
      <div ref={wrap} className={s.scroller} data-reduced={reducedMotion || undefined}>
        <section className={s.stage} style={{ backgroundImage: 'url(/3d/lab.webp)' }} aria-labelledby="tech-title">
          <ModelCanvas kind="tech" progress={t} reduced={reducedMotion} label="A 3D humanoid robot head that separates into its parts as you scroll" />
          <div className={s.menu}>
            <h1 id="tech-title" className={s.title}><em>01</em> Tech</h1>
            <ul className={s.choices} aria-label="Tech projects">
              {list.map((p) => (
                <li key={p.slug}>
                  <Link to={projectPath(p)} className={s.choice} data-on={p.slug === 'humanoid-robot' || undefined} onClick={() => play('click')}>
                    {p.slug === 'humanoid-robot' && <span aria-hidden="true">» </span>}{displayTitle(p)}
                  </Link>
                </li>
              ))}
            </ul>
            <div className={s.control}>
              <input type="range" min={0} max={100} value={pct} aria-label="Separate the robot head into its parts" aria-valuetext={`${pct}% separated`} onChange={(e) => seek(+e.target.value / 100)} />
              <div className={s.readout}>
                <span>{t < 0.02 ? (reducedMotion ? 'DRAG TO DISASSEMBLE' : 'SCROLL TO DISASSEMBLE ↓') : `${pct}%  /  12 COMPONENT GROUPS`}</span>
                <button type="button" className={s.toggle} onClick={() => seek(t > 0.5 ? 0 : 1)}>{t > 0.5 ? 'Reassemble' : 'Take it apart'}</button>
              </div>
            </div>
          </div>
          {head && <p className={s.note}>Illustrated model. <Link to={projectPath(head)}>See the real robot</Link></p>}
        </section>
      </div>
      <section className={s.after}>
        <h2>All tech projects</h2>
        <ul className={s.cards}>
          {list.map((p) => (
            <li key={p.slug}>
              <Link to={projectPath(p)} className={s.card} data-spot>
                <span className="chip">{p.kind}</span>
                <strong>{p.title}</strong>
                <span>{p.summary}</span>
                <span className={s.more}>Open project <Icon name="arrow" /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function stickyTop() {
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 64
}
