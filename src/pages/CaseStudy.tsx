import { Link, useParams } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { RobotFace } from '../components/RobotFace'
import { Cover } from '../components/Cover'
import { findProject, nextInCategory, projectPath } from '../content'
import { useMeta } from '../lib/useMeta'
import NotFound from './NotFound'
import s from './CaseStudy.module.css'

export default function CaseStudy() {
  const { slug } = useParams()
  const p = findProject('tech', slug)
  useMeta(p?.title ?? 'Off frequency', p ? `${p.title}: ${p.summary}` : 'This station is off frequency.')
  if (!p) return <NotFound />
  const next = nextInCategory(p)
  const sections: [string, string | undefined][] = [
    ['Problem', p.challenge],
    ['My contribution', p.contribution],
    ['Outcome', p.outcome],
  ]
  return (
    <article className={`page ${s.page}`}>
      <div className={s.bg} aria-hidden="true" />
      <nav aria-label="Breadcrumb" className={s.crumb}>
        <Link to="/tech"><Icon name="back" size={16} /> 01 Tech</Link>
      </nav>
      <header className={s.hero}>
        <div>
          <span className="chip">{p.kind}</span>
          <h1 className={s.title}>{p.title}</h1>
          <hr className="rule" />
          <p className={s.lede}>{p.summary}</p>
          {p.role && <p className={s.meta}>Role: {p.role}</p>}
          {p.year && <p className={s.meta}>Year: {p.year}</p>}
          {p.links && (
            <div className={s.linkRow}>
              {p.links.map((l, i) => (
                <a key={l.href} href={l.href} className={`btn small${i ? ' ghost' : ''}`} rel="noopener" target="_blank">{l.label} <Icon name="arrow" size={14} /></a>
              ))}
            </div>
          )}
        </div>
        {p.slug === 'humanoid-robot' ? <RobotFace /> : <Cover project={p} size="l" />}
      </header>

      {!p.approved && (
        <p className="draft-note">Draft preview. Sruthi is still confirming some details on this page.</p>
      )}

      {sections.filter(([, v]) => v).length > 0 && (
        <section className={s.trio}>
          {sections.filter(([, v]) => v).map(([h, v]) => (
            <div key={h}><h2>{h}</h2><p>{v}</p></div>
          ))}
        </section>
      )}

      {p.howItWorks && (
        <section className={s.block}><h2>How it works</h2><p className={s.prose}>{p.howItWorks}</p></section>
      )}

      {p.steps && (
        <section className={s.block}>
          <h2>A short journey</h2>
          <ol className={s.steps}>{p.steps.map((f) => <li key={f}>{f}</li>)}</ol>
        </section>
      )}

      {p.focus && (
        <section className={s.block}>
          <h2>The idea</h2>
          <ul className={s.focus}>{p.focus.map((f) => <li key={f}>{f}</li>)}</ul>
        </section>
      )}

      {p.decisions && (
        <section className={s.block}>
          <h2>{p.decisions.length > 1 ? 'Design decisions' : 'A design decision'}</h2>
          {p.decisions.map((d) => <p key={d} className={s.decision}>{d}</p>)}
        </section>
      )}

      {p.media && p.media.length > 0 && (
        <section className={s.block}>
          <h2>From the project</h2>
          <div className={s.gallery}>
            {p.media.map((m) => (
              <figure key={m.src} className={s.shot} data-tall={(m.height ?? 0) > (m.width ?? 1) || undefined}>
                {/\.(mp4|webm)$/i.test(m.src) ? (
                  <video controls muted playsInline preload="none" poster={m.poster} src={m.src} aria-label={m.alt} width={m.width} height={m.height} />
                ) : (
                  <img src={m.src} alt={m.alt} loading="lazy" width={m.width} height={m.height} />
                )}
                <figcaption>{m.label && <span className={s.label}>{m.label}</span>} {m.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {p.tools && (
        <section className={s.block}>
          <h2>Tools and methods</h2>
          <ul className={s.tools}>{p.tools.map((t) => <li key={t} className="chip">{t}</li>)}</ul>
          {p.toolsNote && <p className={s.prose}>{p.toolsNote}</p>}
        </section>
      )}

      {p.lessons && (
        <section className={s.block}><h2>What I took away</h2><ul className={s.focus}>{p.lessons.map((d) => <li key={d}>{d}</li>)}</ul></section>
      )}

      {p.publication && (
        <section className={s.block}>
          <h2>Publication</h2>
          <p className={s.prose}>
            <a href={p.publication.href} rel="noopener" target="_blank">{p.publication.title}</a>. {p.publication.venue}.<br />
            <small>{p.publication.authors}</small>
          </p>
        </section>
      )}

      {p.credits && (
        <section className={s.block}><h2>Team</h2><ul className={s.credits}>{p.credits.map((c) => <li key={c}>{c}</li>)}</ul></section>
      )}

      <nav className={s.end} aria-label="More tech">
        <Link to="/tech" className="btn ghost"><Icon name="back" /> Back to Tech</Link>
        {next && <Link to={projectPath(next)} className="btn">Next: {next.shortTitle ?? next.title} <Icon name="arrow" /></Link>}
      </nav>
    </article>
  )
}
