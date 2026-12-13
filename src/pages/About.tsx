import '@fontsource/caveat/600.css'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { PixelPlant } from '../components/PixelPlant'
import { site } from '../content'
import { useMeta } from '../lib/useMeta'
import { useStation } from '../lib/station'
import s from './About.module.css'

export default function About() {
  useMeta('About', site.shortBio)
  const [face, setFace] = useState<'smile' | 'cheer'>('smile')
  const { play } = useStation()
  const track = useRef<HTMLOListElement>(null)
  const [reached, setReached] = useState(0)

  // The metro train rides down the timeline as each stop scrolls into view.
  useEffect(() => {
    const el = track.current
    if (!el || typeof IntersectionObserver === 'undefined') { setReached(site.timeline.length - 1); return }
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setReached((r) => Math.max(r, Number((e.target as HTMLElement).dataset.i)))
    }, { rootMargin: '0px 0px -35% 0px' })
    el.querySelectorAll('li').forEach((li) => io.observe(li))
    return () => io.disconnect()
  }, [])

  return (
    <div className={`page ${s.page}`}>
      <div className="night-bg" />
      <div className={s.grid}>
        <figure className={s.portrait}>
          <button type="button" className={s.faceBtn} onClick={() => { setFace((f) => (f === 'smile' ? 'cheer' : 'smile')); play('soft') }} aria-label="Say hi to pixel Sruthi">
            <img className="sprite" src={`/art/${face}.webp`} alt="Pixel portrait of Sruthi in lavender glasses, star headphones and a brown dress" width={512} height={512} />
          </button>
          <figcaption>Tap to say hi.</figcaption>
          <figure className={s.polaroid}>
            <img src="/art/sruthi-photo.webp" alt="Photo of Sruthi smiling, in glasses and a black jacket, beside a glowing AI Lab sign" width={700} height={1050} loading="lazy" />
            <figcaption>The real one.</figcaption>
          </figure>
        </figure>
        <div className={s.text}>
          <h1 className={s.badge}>About Sruthi</h1>
          <p className={s.role}>AI engineer with roots in robotics</p>
          <p className={s.intro}>{site.aboutIntro}</p>
          {site.about.map((p) => <p key={p.slice(0, 20)} className={s.para}>{p}</p>)}
          <ul className={s.socials} aria-label="Elsewhere">
            {site.socials.map((l) => <li key={l.href}><a href={l.href} rel="noopener me" target="_blank">{l.label}</a></li>)}
          </ul>
          <div className={s.links}>
            <Link to="/tech" className="btn small teal">01 Tech</Link>
            <Link to="/branding" className="btn small">02 Branding</Link>
            <Link to="/side-quests" className="btn small ghost">Side quests</Link>
          </div>
        </div>
      </div>
      <section className={s.line} aria-labelledby="ms">
        <h2 id="ms">How I got here</h2>
        <div className={s.lineGrid}>
          <ol className={s.track} ref={track} style={{ ['--n' as string]: site.timeline.length, ['--at' as string]: reached }}>
            {site.timeline.map((m, i) => (
              <li key={m.label} data-i={i} data-on={i <= reached || undefined}>
                <span className={s.stop} aria-hidden="true" />
                <span className={s.when}>{m.when}</span>
                <strong>{m.label}</strong>
                <small>{m.detail}</small>
              </li>
            ))}
            <img className={`sprite ${s.train}`} src="/art/metro.webp" alt="" width={512} height={512} loading="lazy" aria-hidden="true" />
          </ol>
          <aside className={s.garden}>
            <PixelPlant kind="cherry" wind="breeze" dir={1} seed={11} />
            <p>Shake the tree. There are <Link to="/side-quests/pixel-garden">more in the garden</Link>.</p>
          </aside>
        </div>
      </section>
      <section className={s.cta}>
        <p>{site.cta}</p>
        <Link to="/contact" className="btn">Get in touch</Link>
      </section>
    </div>
  )
}
