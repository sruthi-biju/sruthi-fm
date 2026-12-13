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
          {p.links?.map((l) => (
            <a key={l.href} href={l.href} className="btn" rel="noopener">{l.label}</a>
          ))}
        </div>
        {p.slug === 'humanoid-robot' ? <RobotFace /> : <Cover project={p} size="l" />}
      </header>

      {!p.approved && (
        <p className="draft-note">
          Draft preview. Problem, personal contribution, outcome, constraints and evidence appear here once Sruthi confirms them.
        </p>
      )}

      {sections.filter(([, v]) => v).length > 0 && (
        <section className={s.trio}>
          {sections.filter(([, v]) => v).map(([h, v]) => (
            <div key={h}><h2>{h}</h2><p>{v}</p></div>
          ))}
        </section>
      )}

      {p.focus && (
        <section className={s.block}>
          <h2>{p.slug === 'humanoid-robot' ? 'What it explores' : 'The idea'}</h2>
          <ul className={s.focus}>
            {p.focus.map((f) => <li key={f}>{f}</li>)}
          </ul>
        </section>
      )}

      {p.decisions && (
        <section className={s.block}><h2>Decisions</h2><ul className={s.focus}>{p.decisions.map((d) => <li key={d}>{d}</li>)}</ul></section>
      )}

      {p.tools && (
        <section className={s.block}>
          <h2>Known hardware and tools</h2>
          <ul className={s.tools}>{p.tools.map((t) => <li key={t} className="chip">{t}</li>)}</ul>
        </section>
      )}

      {p.lessons && (
        <section className={s.block}><h2>Lessons</h2><ul className={s.focus}>{p.lessons.map((d) => <li key={d}>{d}</li>)}</ul></section>
      )}

      <nav className={s.end} aria-label="More tech">
        <Link to="/tech" className="btn ghost"><Icon name="back" /> Back to Tech</Link>
        {next && <Link to={projectPath(next)} className="btn">Next: {next.shortTitle ?? next.title} <Icon name="arrow" /></Link>}
      </nav>
    </article>
  )
}
