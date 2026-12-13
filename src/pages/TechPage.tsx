import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Cover } from '../components/Cover'
import { Icon } from '../components/Icon'
import { byCategory, displayTitle, projectPath } from '../content'
import { useMeta } from '../lib/useMeta'
import { useStation } from '../lib/station'
import s from './TechPage.module.css'

export default function TechPage() {
  useMeta('01 Tech', 'Robotics, AI and software projects by Sruthi Biju, starting with a humanoid facial robot.')
  const list = byCategory('tech')
  const [sel, setSel] = useState(list[0]?.slug)
  const p = list.find((x) => x.slug === sel) ?? list[0]
  const { play } = useStation()
  return (
    <div className={`page ${s.page}`}>
      <div className={s.bg} aria-hidden="true" />
      <div className={s.left}>
        <span className="eyebrow">91.2 FM</span>
        <h1 className="title-xl">
          <span className={s.num}>01</span> Tech
        </h1>
        <hr className={s.rule} />
        <ul className={s.presets} aria-label="Tech projects">
          {list.map((x, i) => (
            <li key={x.slug} className={s.preset} data-on={x.slug === p?.slug || undefined}>
              <button type="button" aria-pressed={x.slug === p?.slug} onClick={() => { setSel(x.slug); play('click') }}>
                <span className={s.pnum}>P{i + 1}</span> {displayTitle(x)}
              </button>
              <Link to={projectPath(x)} className={s.direct} aria-label={`Open ${x.title}`}>
                <Icon name="arrow" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
      {p && (
        <section className={s.preview} aria-live="polite" aria-label={`Selected: ${p.title}`}>
          <div className={s.screen}>
            {p.slug === 'humanoid-robot' ? (
              <div className={s.schematic}>
                <img className="sprite" src="/art/robot.webp" alt="" width={512} height={512} />
                <span className={s.mascot}>Station mascot. Real robot footage will be labelled on the case page.</span>
              </div>
            ) : (
              <Cover project={p} size="l" />
            )}
            <div className={s.readout} aria-hidden="true">
              <span>{p.slug.toUpperCase().replace(/-/g, '_')}</span>
              {(p.focus ?? []).slice(0, 4).map((f, i) => (
                <span key={f}>CH{i + 1} {f.slice(0, 18).toUpperCase()}</span>
              ))}
            </div>
          </div>
          <div className={s.info}>
            <span className="chip">{p.kind}</span>
            <h2>{p.title}</h2>
            {p.role && <p className={s.role}>Role: {p.role}</p>}
            <p>{p.summary}</p>
            <Link to={projectPath(p)} className="btn">Open project <Icon name="arrow" /></Link>
          </div>
        </section>
      )}
    </div>
  )
}
