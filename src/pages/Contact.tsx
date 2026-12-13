import '@fontsource/caveat/600.css'
import '@fontsource/fraunces/800.css'
import { ContactTerminal } from '../components/ContactTerminal'
import { site } from '../content'
import { useMeta } from '../lib/useMeta'
import s from './Contact.module.css'

/** Pixel hibiscus, drawn on a 16×16 grid. */
const FLOWER = [
  '......GG........',
  '.....GGGG.......',
  '....RRR..RRRR...',
  '...RRRRR.RRRRR..',
  '...RRrRRRRRrRR..',
  '..GRRRrrYrrRRR..',
  '.GGGRRRrYYrRR...',
  'GGGRRRRYYyYRRRR.',
  '.GRRRRrrYyrrRRRR',
  '..RRRRRrrrRRRRR.',
  '..RRRRRR.RRRRR..',
  '...RRRR...RRRGG.',
  '....RR.....GGGG.',
  '..........GGGGG.',
  '...........GGG..',
  '................',
]
const FC: Record<string, string> = { R: '#e8452c', r: '#b8321f', Y: '#ffd24a', y: '#fff3cb', G: '#3f9a5a' }

export default function Contact() {
  useMeta('Contact', 'Send Sruthi Biju a postcard from the Sruthi FM studio.')
  return (
    <div className={`page ${s.page}`}>
      <div className="night-bg" />
      <div className={s.layout}>
        <div className={s.side}>
          <span className="eyebrow">Studio line</span>
          <h1 className={s.title}>Send a <br />postcard</h1>
          <svg className={s.swoosh} viewBox="0 0 160 14" aria-hidden="true"><path d="M2 10 Q60 0 158 6" /><path d="M20 13 Q80 6 140 10" /></svg>
          <p className={s.hand}>{site.cta}</p>
          <svg className={s.arrow} viewBox="0 0 90 50" aria-hidden="true"><path d="M4 8 C20 44 50 44 80 24" /><path d="M68 18 L82 23 L74 36" /></svg>
          <p className={s.links}>
            {site.publicEmail && <a href={`mailto:${site.publicEmail}`}>{site.publicEmail}</a>}
            {site.socials.map((l) => <a key={l.href} href={l.href} rel="noopener me" target="_blank">{l.label}</a>)}
          </p>
          <svg className={s.flower} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
            {FLOWER.flatMap((row, y) => [...row].map((c, x) => (FC[c] ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={FC[c]} /> : null)))}
          </svg>
        </div>
        <ContactTerminal />
      </div>
    </div>
  )
}
