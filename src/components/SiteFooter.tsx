import { Link } from 'react-router-dom'
import { site } from '../content'
import { Icon } from './Icon'
import { useOpenAsk } from '../lib/ask'
import s from './SiteFooter.module.css'

const EXPLORE = [
  { to: '/work', label: 'All work' },
  { to: '/tech', label: 'Tech' },
  { to: '/branding', label: 'Branding' },
  { to: '/side-quests', label: 'Side quests' },
]
const ABOUT = [
  { to: '/about', label: 'About me' },
  { to: '/about/walk', label: 'Memory Lane' },
  { to: '/contact', label: 'Contact' },
]

export function SiteFooter() {
  const year = new Date().getFullYear()
  const openAsk = useOpenAsk()
  return (
    <footer className={s.footer}>
      <div className={s.grid}>
        <section className={s.brand} aria-label="About this site">
          <Link to="/" className={s.mark}>
            <Icon name="antenna" size={20} />
            <span>Sruthi FM</span>
            <span className={s.freq}>{site.frequency}</span>
          </Link>
          <p className={s.line}><strong>{site.owner}</strong>, AI engineer and designer.</p>
          <p className={s.tag}>{site.tagline}</p>
          <Link to="/contact" className={s.cta}>Start a conversation</Link>
        </section>
        <nav aria-label="Explore" className={s.col}>
          <h2>Explore</h2>
          <ul>{EXPLORE.map((l) => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}</ul>
        </nav>
        <nav aria-label="About" className={s.col}>
          <h2>Me</h2>
          <ul>
            {ABOUT.map((l) => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}
            <li><button type="button" className={s.link} onClick={openAsk}>Ask Mini Sruthi</button></li>
          </ul>
        </nav>
        <section aria-label="Contact" className={s.col}>
          <h2>Connect</h2>
          <ul>
            {site.publicEmail && <li><a href={`mailto:${site.publicEmail}`}>{site.publicEmail}</a></li>}
            {site.phone && <li><a href={`tel:${site.phone.replace(/\s/g, '')}`}>{site.phone}</a></li>}
            {site.socials.map((l) => <li key={l.href}><a href={l.href} rel="noopener me" target="_blank">{l.label}</a></li>)}
          </ul>
        </section>
      </div>
      <div className={s.base}>
        <p>© {year} {site.owner}. All rights reserved.</p>
        <p>Designed and built by me in Kochi, India. <span className="mono">88.4 FM</span> is a fictional station.</p>
        <a href="#main" className={s.top} onClick={(e) => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }) }}>Back to top ↑</a>
      </div>
    </footer>
  )
}
