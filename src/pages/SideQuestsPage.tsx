import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { ClawMachine, type Prize } from '../components/ClawMachine'
import { byCategory, projectPath } from '../content'
import { useMeta } from '../lib/useMeta'
import { useStation } from '../lib/station'
import s from './SideQuestsPage.module.css'

const COLORS = ['#ff89bd', '#76ffe0', '#ffe795', '#b9a5ff']

export default function SideQuestsPage() {
  useMeta('Side quests', 'Animated stories, a pixel garden and a rooftop ASCII game from Sruthi FM.')
  const { tune } = useStation()
  const list = [
    ...byCategory('side-quests').map((p) => ({ slug: p.slug, title: p.shortTitle ?? p.title, kind: p.kind, href: projectPath(p), icon: p.icon ?? 'star' })),
    { slug: 'pixel-garden', title: 'Pixel garden', kind: 'Trees you can shake', href: '/side-quests/pixel-garden', icon: 'tree' },
    { slug: 'dead-air', title: 'Dead Air', kind: 'Rooftop ASCII game', href: '/side-quests/dead-air', icon: 'at' },
  ]
  const prizes: Prize[] = list.map((q, i) => ({ ...q, color: COLORS[i % COLORS.length], x: 0.34 + (i * 0.56) / Math.max(1, list.length - 1) }))
  const [prize, setPrize] = useState<Prize | null>(null)
  const [note, setNote] = useState('')

  return (
    <div className={`page ${s.page}`}>
      <div className="night-bg" />
      <header className={s.head}>
        <span className="eyebrow">101.7 FM</span>
        <h1 className="title-xl">Side quests</h1>
        <p className={s.intro}>Stories, a garden and one small game. Steer the claw over a prize and drop it, or pick from the list.</p>
      </header>
      <div className={s.layout}>
        <ClawMachine prizes={prizes} onWin={(p, n) => { setPrize(p); setNote(n) }} />
        <div className={s.side}>
          <div className={s.result} role="status" aria-live="polite">
            {prize ? (
              <>
                <span className="eyebrow">You won</span>
                <h2>{prize.title}</h2>
                <p>{prize.kind}</p>
                <Link to={prize.href} className="btn" onClick={() => prize.slug === 'dead-air' && tune('dead-air')}>Open {prize.title} <Icon name="arrow" /></Link>
              </>
            ) : (
              <p className={s.wait}>{note || 'The machine is stocked. Your prize rolls out of the chute.'}</p>
            )}
          </div>
          <h2 className={s.listTitle}>Everything in the machine</h2>
          <ul className={s.list}>
            {prizes.map((q) => (
              <li key={q.slug}>
                <Link to={q.href} className={s.item} data-spot onClick={() => q.slug === 'dead-air' && tune('dead-air')}>
                  <span className={s.ball} style={{ background: q.color }}><Icon name={q.icon} size={22} /></span>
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
