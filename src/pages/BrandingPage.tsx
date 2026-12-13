import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { byCategory, projectPath, site } from '../content'
import type { Project } from '../content/types'
import { useMeta } from '../lib/useMeta'
import { useStation } from '../lib/station'
import s from './BrandingPage.module.css'

const PER_VIEW = 2

export default function BrandingPage() {
  useMeta('02 Branding', 'Brand identity work by Sruthi Biju, filed as cassette sleeves on the studio mixer.')
  const list = byCategory('branding')
  const [page, setPage] = useState(0)
  const pages = Math.max(1, Math.ceil(list.length / PER_VIEW))
  const shown = list.slice(page * PER_VIEW, page * PER_VIEW + PER_VIEW)
  return (
    <div className={`page ${s.page}`}>
      <div className={s.bg} aria-hidden="true" />
      <header className={s.head}>
        <span className="eyebrow">96.4 FM</span>
        <h1 className="title-xl"><span className={s.num}>02</span> Branding</h1>
        <p className={s.intro}>Identity work, filed like tapes. Pick a sleeve to open its case.</p>
      </header>
      <div className={s.desk}>
        <div className={s.mixer} aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => <span key={i} className={s.fader} style={{ ['--h' as string]: `${20 + ((i * 37) % 60)}%` }} />)}
        </div>
        <ul className={s.sleeves}>
          {shown.map((p, i) => <Sleeve key={p.slug} p={p} i={i} />)}
        </ul>
      </div>
      <p className={s.also}>Also on this station: brand design for {site.brandCredits.join(' and ')}. Full cases for these are on the way.</p>
      {pages > 1 && (
        <nav className={s.pager} aria-label="More sleeves">
          <button type="button" className="btn small ghost" disabled={page === 0} onClick={() => setPage((x) => x - 1)}><Icon name="back" /> Previous</button>
          <span className="mono">{page + 1} / {pages}</span>
          <button type="button" className="btn small ghost" disabled={page === pages - 1} onClick={() => setPage((x) => x + 1)}>Next <Icon name="arrow" /></button>
        </nav>
      )}
    </div>
  )
}

function Sleeve({ p, i }: { p: Project; i: number }) {
  const { tune } = useStation()
  const t = p.theme ?? { bg: '#211939', ink: '#fff3cb', paper: '#fff3cb', accent: '#76ffe0', font: 'display' as const }
  const onMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -10}deg`)
    e.currentTarget.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 14}deg`)
  }
  const onLeave = (e: React.PointerEvent<HTMLAnchorElement>) => {
    e.currentTarget.style.setProperty('--rx', '0deg')
    e.currentTarget.style.setProperty('--ry', i === 0 ? '8deg' : '-6deg')
  }
  return (
    <li className={s.item}>
      <Link
        to={projectPath(p)}
        className={s.sleeve}
        data-variant={p.slug}
        style={{ ['--bg' as string]: t.bg, ['--ink' as string]: t.ink, ['--ac' as string]: t.accent, ['--ry' as string]: i === 0 ? '8deg' : '-6deg' }}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        onClick={() => tune('branding')}
        aria-describedby={`sleeve-${p.slug}`}
      >
        <span className={s.spine} aria-hidden="true">{p.title}</span>
        <span className={s.face} aria-hidden="true">
          <span className={s.word} data-font={t.font}>{p.title}</span>
          {p.media?.[0] ? (
            <img className={s.photo} src={p.media[0].src} alt="" loading="lazy" />
          ) : (
            <span className={s.art} />
          )}
          <span className={s.cap}>{p.year ? `${p.year} · ` : ''}{p.sections?.length ?? 0} sections inside</span>
        </span>
        <span className="visually-hidden">Open {p.title}</span>
      </Link>
      <div className={s.label} id={`sleeve-${p.slug}`}>
        <h2>{p.title}</h2>
        <p>{p.kind}</p>
      </div>
    </li>
  )
}
