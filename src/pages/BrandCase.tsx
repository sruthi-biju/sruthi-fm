import { useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { Lightbox, type Slide } from '../components/Lightbox'
import { findProject, nextInCategory, projectPath } from '../content'
import { useMeta } from '../lib/useMeta'
import NotFound from './NotFound'
import s from './BrandCase.module.css'

export default function BrandCase() {
  const { slug } = useParams()
  const p = findProject('branding', slug)
  useMeta(p ? `${p.title} identity` : 'Off frequency', p ? `${p.title}: ${p.summary}` : 'This station is off frequency.')
  const [open, setOpen] = useState<number | null>(null)
  const opener = useRef<HTMLElement | null>(null)
  if (!p) return <NotFound />
  const t = p.theme ?? { bg: '#211939', ink: '#fff3cb', paper: '#2d2350', accent: '#76ffe0', font: 'display' as const }
  const theme = { ['--b-bg' as string]: t.bg, ['--b-ink' as string]: t.ink, ['--b-paper' as string]: t.paper, ['--b-ac' as string]: t.accent } as React.CSSProperties
  const sections = p.sections ?? []
  const slides: Slide[] = sections.flatMap((sec) =>
    sec.plates.map((title) => {
      const m = p.media?.find((x) => x.caption === title)
      return { title, caption: `${sec.label}: ${title}`, src: m?.src, alt: m?.alt, credit: m?.credit }
    }),
  )
  const next = nextInCategory(p)
  let k = -1
  return (
    <article className={s.case} style={theme} data-font={t.font}>
      <header className={s.hero}>
        <div className={s.heroText}>
          <Link to="/branding" className={s.crumb}><Icon name="back" size={16} /> 02 Branding</Link>
          <h1 className={s.title}>{p.title}</h1>
          <p className={s.sub}>{p.kind}<br />Design case study</p>
          <hr className={s.rule} />
          <p className={s.lede}>{p.summary}</p>
        </div>
        <nav className={s.tabs} aria-label="Case sections">
          {sections.map((sec) => <a key={sec.id} href={`#${sec.id}`}>{sec.label}</a>)}
        </nav>
      </header>

      <div className={s.body}>
        {!p.approved && (
          <p className={s.note}>Draft preview. Sruthi is still confirming the final lockup, type and credits. Rendered applications are labelled as mockups.</p>
        )}
        {p.focus && (
          <section className={s.brief}>
            <h2>Brief</h2>
            <ul>{p.focus.map((f) => <li key={f}>{f}</li>)}</ul>
            {p.challenge && <p>{p.challenge}</p>}
            {p.decisions && <><h3>Reasoning</h3><ul>{p.decisions.map((d) => <li key={d}>{d}</li>)}</ul></>}
          </section>
        )}
        {sections.map((sec) => (
          <section key={sec.id} id={sec.id} className={s.section} aria-labelledby={`${sec.id}-h`}>
            <h2 id={`${sec.id}-h`}>{sec.label}</h2>
            <div className={s.plates}>
              {sec.plates.map((title) => {
                k += 1
                const idx = k
                const m = p.media?.find((x) => x.caption === title)
                return (
                  <button key={title} type="button" className={s.plate} onClick={(e) => { opener.current = e.currentTarget; setOpen(idx) }}>
                    {m ? <img src={m.src} alt={m.alt} loading="lazy" /> : <span className={s.plateMark}>{p.title}</span>}
                    <span className={s.plateCap}>{title}{!m && ' · pending'}{m?.credit && <small>{m.credit}</small>}</span>
                  </button>
                )
              })}
            </div>
          </section>
        ))}
        {p.credits && (
          <section className={s.section}><h2>Credits</h2><ul>{p.credits.map((c) => <li key={c}>{c}</li>)}</ul></section>
        )}
        <nav className={s.end} aria-label="More branding">
          <Link to="/branding" className={s.endLink}><Icon name="back" /> Back to Branding</Link>
          {next && <Link to={projectPath(next)} className={s.endLink}>Next: {next.title} <Icon name="arrow" /></Link>}
        </nav>
      </div>
      {open !== null && (
        <Lightbox slides={slides} index={open} onIndex={setOpen} theme={theme} onClose={() => { setOpen(null); opener.current?.focus() }} />
      )}
    </article>
  )
}
