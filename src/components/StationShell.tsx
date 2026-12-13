import { lazy, Suspense, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation, useSearchParams } from 'react-router-dom'
import { hasDrafts, site } from '../content'
import { useMotion } from '../lib/motion'
import { useStation } from '../lib/station'
import { askOpener, useOpenAsk } from '../lib/ask'
import { Icon } from './Icon'
import { TuneFlash } from './TuneFlash'
import s from './StationShell.module.css'

const MiniSruthi = lazy(() => import('./MiniSruthi'))

const NAV = [
  { to: '/work', label: 'Work' },
  { to: '/side-quests', label: 'Side quests' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export function StationShell() {
  const { soundOn, setSoundOn, paused, setPaused, play } = useStation()
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const { animate: motionOn } = useStation()
  useMotion(location.pathname, motionOn)
  const askOpen = params.get('ask') === '1'
  const openAskParam = useOpenAsk()
  const [menuOpen, setMenuOpen] = useState(false)
  const isHome = location.pathname === '/'

  useEffect(() => setMenuOpen(false), [location.pathname])

  const openAsk = (e: React.MouseEvent<HTMLElement>) => {
    play('soft')
    openAskParam(e)
  }
  const closeAsk = () => {
    const next = new URLSearchParams(params)
    next.delete('ask')
    setParams(next, { replace: true, preventScrollReset: true })
    const el = askOpener.el && document.contains(askOpener.el) ? askOpener.el : document.querySelector<HTMLElement>('[data-ask-opener]')
    askOpener.el = null
    requestAnimationFrame(() => el?.focus())
  }

  return (
    <div className={s.shell} data-home={isHome || undefined}>
      <a className="skip" href="#main">Skip to content</a>
      <header className={s.header}>
        <Link to="/" className={s.mark} aria-label={`${site.name}, home`}>
          <span className={s.markIcon}><Icon name="antenna" size={22} /></span>
          <span className={s.markName}>Sruthi FM</span>
          <span className={s.markFreq}>{site.frequency}</span>
        </Link>
        {hasDrafts && <span className={s.draft} title="Project copy is draft text awaiting Sruthi's review">Draft preview</span>}
        <nav aria-label="Main" className={s.nav} data-open={menuOpen || undefined} id="main-nav">
          <ul>
            {NAV.map((n) => (
              <li key={n.to}>
                <NavLink to={n.to} className={({ isActive }) => (isActive ? s.active : undefined)}>{n.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className={s.tools}>
          <button type="button" className={s.tool} aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}>
            <Icon name={soundOn ? 'sound' : 'mute'} />
            <span className={s.toolLabel}>{soundOn ? 'Sound on' : 'Sound off'}</span>
          </button>
          <button type="button" className={s.tool} aria-pressed={paused} onClick={() => setPaused(!paused)}>
            <Icon name={paused ? 'play' : 'pause'} />
            <span className={s.toolLabel}>{paused ? 'Motion paused' : 'Pause motion'}</span>
          </button>
          <button type="button" className={s.ask} onClick={openAsk} data-ask-opener aria-haspopup="dialog" aria-expanded={askOpen}>
            <Icon name="chat" />
            <span className={s.askLabel}>Ask Mini Sruthi</span>
          </button>
          <button type="button" className={s.menuBtn} aria-expanded={menuOpen} aria-controls="main-nav" onClick={() => setMenuOpen((o) => !o)}>
            <Icon name={menuOpen ? 'close' : 'menu'} />
            <span className="visually-hidden">Menu</span>
          </button>
        </div>
      </header>
      <main id="main" tabIndex={-1} className={s.main}>
        <Outlet />
      </main>
      {!isHome && (
        <footer className={s.footer}>
          <p>
            <span className="mono">88.4 FM</span> is a fictional station. Broadcasting from Kochi in pixels.
          </p>
          <nav aria-label="Footer">
            <Link to="/">Studio</Link> <Link to="/work">Work</Link> <Link to="/tech">Tech</Link> <Link to="/branding">Branding</Link>{' '}
            <Link to="/side-quests">Side quests</Link> <Link to="/about">About</Link> <Link to="/contact">Contact</Link>
          </nav>
          <nav aria-label="Elsewhere">
            {site.socials.map((l) => <a key={l.href} href={l.href} rel="noopener me" target="_blank">{l.label}</a>)}
          </nav>
        </footer>
      )}
      <TuneFlash />
      {askOpen && (
        <Suspense fallback={null}>
          <MiniSruthi onClose={closeAsk} />
        </Suspense>
      )}
      <ScrollRestoration getKey={(loc) => loc.pathname + loc.search.replace(/[?&]ask=1/, '')} />
    </div>
  )
}
