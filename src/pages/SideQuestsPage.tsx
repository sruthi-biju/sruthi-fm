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
 * Every capsule holds a real side quest.
 */
const CAPSULE = ['sonderfolk', 'pixel-garden', 'sonderfolk', 'dead-air', 'dead-air', 'sonderfolk', 'dead-air', 'pixel-garden', 'pixel-garden']

export default function SideQuestsPage() {
  useMeta('Side quests', 'Animated stories, a pixel garden and a rooftop ASCII game from Sruthi FM.')
  const { reducedMotion, play, tune } = useStation()
  const quests: Quest[] = [
    ...byCategory('side-quests').map((p) => ({ slug: p.slug, title: p.shortTitle ?? p.title, kind: p.kind, href: projectPath(p), letter: (p.shortTitle ?? p.title)[0] })),
    { slug: 'pixel-garden', title: 'Pixel garden', kind: 'Trees you can shake', href: '/side-quests/pixel-garden', letter: 'P' },
    { slug: 'dead-air', title: 'Dead Air', kind: 'Rooftop ASCII game', href: '/side-quests/dead-air', letter: 'D' },
  ]
  const stage = useRef<Stage | null>(null)
  const [won, setWon] = useState<Quest | null>(null)
  const [note, setNote] = useState('')
  const questFor = (capsule: number) => quests.find((q) => q.slug === CAPSULE[capsule]) ?? quests[0]

  const onStage = (st: Stage | null) => {
    stage.current = st
    st?.claw?.listen((e) => {
      if (e.type === 'start') { setWon(null); setNote('') }
      else if (e.type === 'miss') { setNote('The claw came up empty. Line it up over a capsule and try again.'); play('soft') }
      else if (e.type === 'slip') { setNote('So close! The capsule slipped out of the claw. Grab it closer to the middle.'); play('error') }
      else { setWon(questFor(e.capsule)); setNote(''); play('success') }
    })
  }
  const steer = (dir: number) => stage.current?.claw?.steer(dir)
  const drop = () => {
    setWon(null); setNote(''); play('click')
    const claw = stage.current?.claw
    if (claw) claw.drop()
    else setWon(quests[Math.floor(Math.random() * quests.length)]) // No 3D: draw straight away.
  }

  return (
    <div className={s.full}>
      <section className={`${s.stage} ${s.quests}`} style={{ backgroundImage: 'url(/3d/station.webp)' }} aria-labelledby="quest-title">
        <ModelCanvas kind="quests" reduced={reducedMotion} onStage={onStage} label="A 3D capsule machine with a claw inside, on a rainy station platform. Tap the glass to drop the claw there." />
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
          <div
            className={s.pad}
            role="group"
            aria-label="Claw controls. Left and right arrows move the claw, Space or Enter drops it."
            onKeyDown={(e) => {
              if (e.repeat && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); return }
              if (e.key === 'ArrowLeft') { e.preventDefault(); steer(-1) }
              else if (e.key === 'ArrowRight') { e.preventDefault(); steer(1) }
            }}
            onKeyUp={(e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') steer(0) }}
          >
            <button type="button" className={s.dir} aria-label="Move claw left"
              onPointerDown={() => steer(-1)} onPointerUp={() => steer(0)} onPointerLeave={() => steer(0)} onPointerCancel={() => steer(0)}>◀</button>
            <button type="button" className={s.draw} onClick={drop}>Drop the claw</button>
            <button type="button" className={s.dir} aria-label="Move claw right"
              onPointerDown={() => steer(1)} onPointerUp={() => steer(0)} onPointerLeave={() => steer(0)} onPointerCancel={() => steer(0)}>▶</button>
          </div>
          <div className={s.result} role="status" aria-live="polite">
            {won ? (
              <>
                <span>You won <strong>{won.title}</strong>. {won.kind}.</span>
                <Link to={won.href} className={s.go} onClick={() => won.slug === 'dead-air' && tune('dead-air')}>Open <Icon name="arrow" /></Link>
              </>
            ) : <span>{note || 'Steer with the arrows or tap the glass, then drop the claw.'}</span>}
          </div>
        </div>
      </section>
    </div>
  )
}
