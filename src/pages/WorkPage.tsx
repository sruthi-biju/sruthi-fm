import { useEffect, useMemo, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Cover } from '../components/Cover'
import { Icon } from '../components/Icon'
import { categoryLabel, projectPath, projects } from '../content'
import { filterProjects, filters, parseFilter, type Filter } from '../lib/search'
import { useMeta } from '../lib/useMeta'
import s from './WorkPage.module.css'

const FILTER_LABEL: Record<Filter, string> = { all: 'All', tech: 'Tech', branding: 'Branding', 'side-quests': 'Side quests' }

export default function WorkPage() {
  useMeta('Work', 'Searchable index of Sruthi Biju’s robotics, AI, software and branding projects.')
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const filter = parseFilter(params.get('category'))
  const results = useMemo(() => filterProjects(projects, q, filter), [q, filter])
  const input = useRef<HTMLInputElement>(null)

  const update = (next: { q?: string; category?: Filter }) => {
    const p = new URLSearchParams(params)
    const nq = next.q ?? q
    const nc = next.category ?? filter
    if (nq) p.set('q', nq)
    else p.delete('q')
    if (nc !== 'all') p.set('category', nc)
    else p.delete('category')
    setParams(p, { replace: true, preventScrollReset: true })
  }
  const clear = () => {
    const p = new URLSearchParams(params)
    p.delete('q')
    p.delete('category')
    setParams(p, { replace: true, preventScrollReset: true })
    input.current?.focus()
  }

  // "/" jumps to search, unless the visitor is typing somewhere.
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(t.tagName) && !t.isContentEditable) {
        e.preventDefault()
        input.current?.focus()
      }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [])

  return (
    <div className="page">
      <div className="night-bg" />
      <header className={s.head}>
        <span className="eyebrow">All stations</span>
        <h1 className="title-xl">Project index</h1>
      </header>
      <form className={s.tools} role="search" onSubmit={(e) => e.preventDefault()}>
        <label className={s.search}>
          <Icon name="search" size={22} />
          <span className="visually-hidden">Search projects</span>
          <input ref={input} type="search" value={q} placeholder="Search projects" onChange={(e) => update({ q: e.target.value })} autoComplete="off" />
        </label>
        <fieldset className={s.filters}>
          <legend className="visually-hidden">Category</legend>
          {filters.map((f) => (
            <label key={f} className={s.filter} data-on={f === filter || undefined}>
              <input type="radio" name="category" value={f} checked={f === filter} onChange={() => update({ category: f })} />
              {FILTER_LABEL[f]}
            </label>
          ))}
        </fieldset>
      </form>
      <div className={s.status}>
        <p role="status" aria-live="polite">
          {results.length} {results.length === 1 ? 'project' : 'projects'}
          {q && <> matching “{q}”</>}
          {filter !== 'all' && <> in {categoryLabel[filter]}</>}
        </p>
        {(q || filter !== 'all') && (
          <button type="button" className="btn small ghost" onClick={clear}>Clear filters</button>
        )}
      </div>
      {results.length === 0 ? (
        <div className={`panel ${s.empty}`}>
          <h2>Off frequency</h2>
          <p>Nothing matches that search. Try a broader word like “robot”, “AI” or “identity”.</p>
          <button type="button" className="btn" onClick={clear}>Clear filters</button>
        </div>
      ) : (
        <ol className={s.table}>
          <li className={s.rowHead} aria-hidden="true">
            <span>#</span><span>Project</span><span>Category</span><span />
          </li>
          {results.map((p, i) => (
            <li key={p.slug} className={s.row} data-spot>
              <span className={s.num}>{String(i + 1).padStart(2, '0')}</span>
              <span className={s.thumb}><Cover project={p} size="s" /></span>
              <span className={s.info}>
                <Link to={projectPath(p)} className={s.link}>{p.title}</Link>
                <span className={s.summary}>{p.summary}</span>
              </span>
              <span className={s.cat}><span className="chip">{categoryLabel[p.category]}</span></span>
              <span className={s.arrow} aria-hidden="true"><Icon name="arrow" size={22} /></span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
