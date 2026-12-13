import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { byCategory, projectPath } from '../content'
import { useMeta } from '../lib/useMeta'
import { useStation } from '../lib/station'
import s from './SideQuestsPage.module.css'

interface Quest { slug: string; title: string; kind: string; href: string; hue: number }

export default function SideQuestsPage() {
  useMeta('Side quests', 'Animation, explainers, illustration and a rooftop ASCII game from Sruthi FM.')
  const { animate, play, tune } = useStation()
  const quests: Quest[] = [
    ...byCategory('side-quests').map((p, i) => ({ slug: p.slug, title: p.shortTitle ?? p.title, kind: p.kind, href: projectPath(p), hue: [0, 140, 250][i % 3] })),
    { slug: 'dead-air', title: 'Dead Air', kind: 'Rooftop ASCII game', href: '/side-quests/dead-air', hue: 60 },
  ]
  const [turning, setTurning] = useState(false)
  const [prize, setPrize] = useState<Quest | null>(null)
  const timer = useRef<number>()

  const turn = () => {
    if (turning) return
    const pool = quests.filter((q) => q.slug !== prize?.slug)
    const pick = pool[Math.floor(Math.random() * pool.length)]
    play('click')
    window.clearTimeout(timer.current)
    if (!animate) {
      setPrize(pick)
      play('confirm')
      return
    }
    setPrize(null)
    setTurning(true)
    timer.current = window.setTimeout(() => {
      setTurning(false)
      setPrize(pick)
      play('confirm')
    }, 900)
  }

  return (
    <div className={`page ${s.page}`}>
      <div className="night-bg" />
      <header className={s.head}>
        <span className="eyebrow">101.7 FM</span>
        <h1 className="title-xl">Side quests</h1>
        <p className={s.intro}>Stories, explainers, illustration and one small game. Turn the knob for a surprise, or pick from the list.</p>
      </header>
      <div className={s.layout}>
        <div className={s.machine} data-turning={turning || undefined}>
          <div className={s.cap} aria-hidden="true"><span>GACHA</span></div>
          <div className={s.globe} aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => (
              <img key={i} className={`sprite ${s.ball}`} src="/art/capsule.webp" alt="" width={512} height={512}
                style={{ filter: `hue-rotate(${(i * 47) % 360}deg)`, left: `${8 + (i % 3) * 29}%`, top: `${10 + Math.floor(i / 3) * 27}%`, ['--d' as string]: `${i * 60}ms` }} />
            ))}
          </div>
          <div className={s.base}>
            <button type="button" className={s.knob} onClick={turn} aria-describedby="gacha-result" disabled={turning}>
              <span className={s.knobFace} aria-hidden="true" />
              <span className={s.knobLabel}>{turning ? 'Turning…' : 'Turn the knob'}</span>
            </button>
            <div className={s.tray} aria-hidden="true">
              {prize && <img className={`sprite ${s.drop}`} src="/art/capsule.webp" alt="" style={{ filter: `hue-rotate(${prize.hue}deg)` }} />}
            </div>
          </div>
        </div>
        <div className={s.side}>
          <div id="gacha-result" className={s.result} role="status" aria-live="polite">
            {prize ? (
              <>
                <span className="eyebrow">You got</span>
                <h2>{prize.title}</h2>
                <p>{prize.kind}</p>
                <Link to={prize.href} className="btn" onClick={() => prize.slug === 'dead-air' && tune('dead-air')}>Open {prize.title} <Icon name="arrow" /></Link>
              </>
            ) : (
              <p className={s.wait}>{turning ? 'Something is rolling down the chute…' : 'The machine is loaded. Your capsule will appear here.'}</p>
            )}
          </div>
          <h2 className={s.listTitle}>Everything in the machine</h2>
          <ul className={s.list}>
            {quests.map((q) => (
              <li key={q.slug}>
                <Link to={q.href} className={s.item} onClick={() => q.slug === 'dead-air' && tune('dead-air')}>
                  <img className="sprite" src="/art/capsule.webp" alt="" width={40} height={40} style={{ filter: `hue-rotate(${q.hue}deg)` }} />
                  <span><strong>{q.title}</strong><small>{q.kind}</small></span>
                  <Icon name="arrow" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
