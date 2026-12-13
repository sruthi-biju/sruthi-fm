import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { byCategory, projectPath } from '../content'
import { useMeta } from '../lib/useMeta'
import { useStation } from '../lib/station'
import { ModelCanvas } from '../three/ModelCanvas'
import type { Stage } from '../three/stage'
import s from '../three/scenes.module.css'

interface Quest { slug: string; title: string; kind: string; href: string; letter: string }

/**
 * Capsules in the 3D machine, row-major: film, basket, book, flask, code, pencil, controller, leaf, star.
 * Only capsules that match a real side quest can be drawn.
 */
const CAPSULE: Record<number, string> = { 0: 'sonderfolk', 3: 'dead-air', 4: 'dead-air', 6: 'dead-air', 7: 'pixel-garden' }

export default function SideQuestsPage() {
  useMeta('Side quests', 'Animated stories, a pixel garden and a rooftop ASCII game from Sruthi FM.')
  const { reducedMotion, play, tune } = useStation()
  const quests: Quest[] = [
    ...byCategory('side-quests').map((p) => ({ slug: p.slug, title: p.shortTitle ?? p.title, kind: p.kind, href: projectPath(p), letter: (p.shortTitle ?? p.title)[0] })),
    { slug: 'pixel-garden', title: 'Pixel garden', kind: 'Trees you can shake', href: '/side-quests/pixel-garden', letter: 'P' },
    { slug: 'dead-air', title: 'Dead Air', kind: 'Rooftop ASCII game', href: '/side-quests/dead-air', letter: 'D' },
  ]
  const stage = useRef<Stage | null>(null)
  const [busy, setBusy] = useState(false)
  const [won, setWon] = useState<Quest | null>(null)
  const choices = Object.keys(CAPSULE).map(Number).filter((i) => quests.some((q) => q.slug === CAPSULE[i]))

  const spin = async () => {
    if (busy) return
    setBusy(true); setWon(null); play('click')
    let idx: number
    if (stage.current) idx = await stage.current.spin(choices, reducedMotion)
    else idx = choices[Math.floor(Math.random() * choices.length)]
    const q = quests.find((x) => x.slug === CAPSULE[idx]) ?? quests[0]
    setWon(q); setBusy(false); play('success')
  }

  return (
    <div className={s.full}>
      <section className={`${s.stage} ${s.quests}`} style={{ backgroundImage: 'url(/3d/station.webp)' }} aria-labelledby="quest-title">
        <ModelCanvas kind="quests" reduced={reducedMotion} onStage={(st) => (stage.current = st)} onHit={() => spin()} label="A 3D gacha capsule machine on a rainy station platform" />
        <div className={s.menu}>
          <h1 id="quest-title" className={`${s.title} ${s.sign}`}>✦ Side quests ✦</h1>
          <ul className={s.choices} aria-label="Side quests">
            {quests.map((q) => (
              <li key={q.slug}>
                <Link to={q.href} className={s.choice} onClick={() => q.slug === 'dead-air' && tune('dead-air')}>
                  <b aria-hidden="true">{q.letter}</b>{q.title}<span className={s.chev} aria-hidden="true">›</span>
                </Link>
              </li>
            ))}
          </ul>
          <button type="button" className={s.draw} onClick={spin} disabled={busy}>{busy ? 'Turning…' : 'Turn the dial +'}</button>
          <div className={s.result} role="status" aria-live="polite">
            {won && (
              <>
                <span>You drew <strong>{won.title}</strong>. {won.kind}.</span>
                <Link to={won.href} className={s.go} onClick={() => won.slug === 'dead-air' && tune('dead-air')}>Open <Icon name="arrow" /></Link>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
