import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { site } from '../content'
import { useMeta } from '../lib/useMeta'
import { useStation } from '../lib/station'
import s from './About.module.css'

/** Milestones stay empty until Sruthi supplies verified ones; nothing is inferred from mockups. */
const MILESTONES: { label: string; detail: string }[] = [{ label: 'Robotics and Automation', detail: 'Studied Robotics and Automation' }]

export default function About() {
  useMeta('About', 'About Sruthi Biju: robotics, AI tools and brand identity design.')
  const [face, setFace] = useState<'smile' | 'cheer'>('smile')
  const { play } = useStation()
  return (
    <div className={`page ${s.page}`}>
      <div className="night-bg" />
      <div className={s.grid}>
        <figure className={s.portrait}>
          <button type="button" className={s.faceBtn} onClick={() => { setFace((f) => (f === 'smile' ? 'cheer' : 'smile')); play('soft') }} aria-label="Say hi to pixel Sruthi">
            <img className="sprite" src={`/art/${face}.webp`} alt="Pixel portrait of Sruthi in lavender glasses and star headphones" width={512} height={512} />
          </button>
          <figcaption>Tap to say hi.</figcaption>
        </figure>
        <div className={s.text}>
          <h1 className={s.badge}>About Sruthi</h1>
          <p className={s.role}>Robotics, AI tools and brand identity</p>
          <p className={s.intro}>{site.aboutIntro}</p>
          {site.resumeUrl && (
            <a href={site.resumeUrl} className="btn" download>Résumé <Icon name="arrow" /></a>
          )}
          <div className={s.links}>
            <Link to="/tech" className="btn small teal">01 Tech</Link>
            <Link to="/branding" className="btn small">02 Branding</Link>
            <Link to="/side-quests" className="btn small ghost">Side quests</Link>
          </div>
        </div>
      </div>
      <section className={s.line} aria-labelledby="ms">
        <h2 id="ms">Milestones</h2>
        <ol className={s.track}>
          {MILESTONES.map((m) => (
            <li key={m.label}><span className={s.stop} aria-hidden="true" /><strong>{m.label}</strong><small>{m.detail}</small></li>
          ))}
        </ol>
        <img className={`sprite ${s.train}`} src="/art/metro.webp" alt="" width={512} height={512} loading="lazy" />
      </section>
    </div>
  )
}
