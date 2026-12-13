import { Link, useParams } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { findProject, nextInCategory, projectPath } from '../content'
import { useMeta } from '../lib/useMeta'
import NotFound from './NotFound'
import s from './QuestPlayer.module.css'

export default function QuestPlayer() {
  const { slug } = useParams()
  const p = findProject('side-quests', slug)
  useMeta(p?.title ?? 'Off frequency', p ? `${p.title}: ${p.summary}` : 'This station is off frequency.')
  if (!p) return <NotFound />
  const next = nextInCategory(p)
  const video = p.media?.find((m) => /\.(mp4|webm)$/i.test(m.src))
  const image = p.media?.find((m) => !/\.(mp4|webm)$/i.test(m.src))
  return (
    <article className={`page ${s.page}`}>
      <div className="night-bg" />
      <Link to="/side-quests" className={s.crumb}><Icon name="back" size={16} /> Side quests</Link>
      <header className={s.head}>
        <h1 className="title-l">{p.title}</h1>
        <nav className={s.jump} aria-label="On this page">
          <a href="#notes">Story notes</a>
          {p.credits && <a href="#credits">Credits</a>}
          {p.transcript && <a href="#transcript">Transcript</a>}
        </nav>
      </header>
      <div className={s.tv}>
        <div className={s.screen}>
          {video ? (
            <video controls preload="metadata" src={video.src} aria-label={video.alt}>
              {/* captions track goes here when supplied */}
            </video>
          ) : image ? (
            <img src={image.src} alt={image.alt} />
          ) : (
            <div className={s.textEntry}>
              <span className={s.ch}>CH {String(p.order).padStart(2, '0')} · {p.kind}</span>
              <p className={s.big}>{p.featured?.split(' · ')[0] ?? p.summary}</p>
              <p className={s.small}>{p.links?.[0] ? <a href={p.links[0].href} rel="noopener" target="_blank">Watch the reel on Instagram</a> : `No media on this channel yet.`}</p>
            </div>
          )}
        </div>
        <div className={s.knobs} aria-hidden="true"><span /><span /><i /><i /><i /><i /></div>
      </div>
      <section id="notes" className={s.notes}>
        <h2>Story notes</h2>
        {p.featured && <p className={s.featured}>{p.featured}</p>}
        <p className="prose">{p.challenge ?? p.summary}</p>
        {p.endCard && <p className={s.endCard}><span>End card</span>{p.endCard}</p>}
        {p.links && <p>{p.links.map((l) => <a key={l.href} href={l.href} className="btn small" rel="noopener" target="_blank">{l.label} <Icon name="arrow" size={14} /></a>)}</p>}
        {!p.approved && <p className="draft-note">Draft preview. Sruthi is still confirming credits for this page.</p>}
      </section>
      {p.credits && <section id="credits" className={s.notes}><h2>Credits</h2><ul>{p.credits.map((c) => <li key={c}>{c}</li>)}</ul></section>}
      {p.transcript && <section id="transcript" className={s.notes}><h2>Transcript</h2>{p.transcript.split('\n\n').map((t) => <p key={t.slice(0, 24)} className="prose">{t}</p>)}</section>}
      <nav className={s.end} aria-label="More side quests">
        <Link to="/side-quests" className="btn ghost"><Icon name="back" /> All side quests</Link>
        {next && <Link to={projectPath(next)} className="btn">Next: {next.shortTitle ?? next.title} <Icon name="arrow" /></Link>}
      </nav>
    </article>
  )
}
