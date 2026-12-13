import { Link, useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { byCategory, projectPath } from '../content'
import { useMeta } from '../lib/useMeta'
import { useStation } from '../lib/station'
import { ModelCanvas } from '../three/ModelCanvas'
import s from '../three/scenes.module.css'

/** Book order in the 3D scene: left is XED7, right is Arc Story Design. */
const BOOKS = ['xed7', 'arc-story-design']

export default function BrandingPage() {
  useMeta('02 Branding', 'Brand identity work by Sruthi Biju, filed as books on the studio mixer.')
  const list = byCategory('branding')
  const { reducedMotion, play, tune } = useStation()
  const nav = useNavigate()
  const books = BOOKS.map((slug) => list.find((p) => p.slug === slug))
  const open = (i: number) => {
    const p = books[i]
    if (!p) return
    play('click'); tune('branding'); nav(projectPath(p))
  }
  return (
    <div className={s.full}>
      <section className={`${s.stage} ${s.branding}`} style={{ backgroundImage: 'linear-gradient(#21194255, #1b0b2b77), url(/3d/studio.webp)' }} aria-labelledby="brand-title">
        <ModelCanvas kind="branding" reduced={reducedMotion} onHit={open} label="Two 3D books, XED7 and Arc Story Design, resting on a studio mixing desk" />
        <h1 id="brand-title" className={`${s.title} ${s.boxed}`}><em>02</em> Branding</h1>
        <p className={s.caption}>
          {books.map((p, i) => p && (
            <span key={p.slug}>{i > 0 && <span aria-hidden="true"> / </span>}<Link to={projectPath(p)} onClick={() => tune('branding')}>{p.title} +</Link></span>
          ))}
        </p>
      </section>
      <section className={s.after}>
        <h2>All identities</h2>
        <ul className={s.cards}>
          {list.map((p) => (
            <li key={p.slug}>
              <Link to={projectPath(p)} className={s.card} data-spot onClick={() => tune('branding')}>
                <span className="chip">{p.kind}</span>
                <strong>{p.title}</strong>
                <span>{p.summary}</span>
                <span className={s.more}>Open case <Icon name="arrow" /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
