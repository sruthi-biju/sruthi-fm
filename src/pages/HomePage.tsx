import { Link } from 'react-router-dom'
import { StudioScene } from '../components/StudioScene'
import { Cover } from '../components/Cover'
import { byCategory, projectPath, site } from '../content'
import { useMeta } from '../lib/useMeta'
import { useStation } from '../lib/station'
import s from './HomePage.module.css'

export default function HomePage() {
  useMeta('', `${site.owner} builds robots and AI tools and designs brand identities. Tune into Tech or Branding.`)
  const { tune } = useStation()
  const featured = [byCategory('tech')[0], byCategory('branding')[0]].filter(Boolean)
  return (
    <>
      <StudioScene />
      <section className={s.featured} aria-labelledby="featured-title">
        <h2 id="featured-title" className={s.h2}>
          <span className="eyebrow">Now playing</span>
          One from each station
        </h2>
        <div className={s.cards}>
          {featured.map((p, i) => (
            <article key={p.slug} className={s.card}>
              <Link to={projectPath(p)} className={s.coverLink} tabIndex={-1} aria-hidden="true">
                <Cover project={p} />
              </Link>
              <div className={s.body}>
                <span className="chip">{i === 0 ? '01 Tech' : '02 Branding'}</span>
                <h3>{p.title}</h3>
                <p className={s.kind}>{p.kind}</p>
                <p>{p.summary}</p>
                {p.contribution && <p><strong>My part:</strong> {p.contribution}</p>}
                <Link to={projectPath(p)} className="btn small" onClick={() => tune(p.category === 'tech' ? 'tech' : 'branding')}>
                  Open {p.shortTitle ?? p.title}
                </Link>
              </div>
            </article>
          ))}
        </div>
        <div className={s.invite}>
          <img className="sprite" src="/art/mail.webp" alt="" width={512} height={512} loading="lazy" />
          <div>
            <h2>Got a project, a role or a robot that needs a face?</h2>
            <p>Send a message through the studio terminal. The mail cat will carry it over.</p>
            <Link to="/contact" className="btn teal">Send a message</Link>
          </div>
        </div>
      </section>
    </>
  )
}
