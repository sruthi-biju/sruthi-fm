import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { StoryViewer } from '../components/StoryViewer'
import { site } from '../content'
import { posts, stories } from '../content/lane'
import { useMeta } from '../lib/useMeta'
import s from './About.module.css'

const SEEN = 'sfm-seen-stories'
const readSeen = () => { try { return new Set<string>(JSON.parse(localStorage.getItem(SEEN) ?? '[]')) } catch { return new Set<string>() } }

export default function About() {
  useMeta('About', site.shortBio)
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState<'posts' | 'timeline'>(params.get('view') === 'timeline' ? 'timeline' : 'posts')
  const [more, setMore] = useState(false)
  const [seen, setSeen] = useState(readSeen)
  const [story, setStory] = useState<number | null>(null)
  const postId = params.get('post')
  const postIndex = posts.findIndex((x) => x.id === postId)
  // Highlights play oldest-first, like walking the street; the rooftop welcome goes first.
  const reel = [stories[stories.length - 1], ...stories.slice(0, -1).reverse()]

  useEffect(() => {
    if (story === null) return
    const id = reel[story].id
    setSeen((prev) => {
      if (prev.has(id)) return prev
      const n = new Set(prev).add(id)
      try { localStorage.setItem(SEEN, JSON.stringify([...n])) } catch { /* private mode */ }
      return n
    })
  }, [story]) // eslint-disable-line react-hooks/exhaustive-deps

  const openPost = (id: string | null) => {
    const p = new URLSearchParams(params)
    if (id) p.set('post', id)
    else p.delete('post')
    setParams(p, { replace: !!postId && !!id })
  }

  return (
    <div className={`page ${s.page}`}>
      <div className="night-bg" />
      <header className={s.profile}>
        <button type="button" className={s.avatarRing} onClick={() => setStory(0)} aria-label="Play Sruthi’s story highlights">
          <img src="/lane/me.webp" alt="Pixel Sruthi with headphones, glasses and a peace sign" width={360} height={360} />
        </button>
        <div className={s.info}>
          <div className={s.nameRow}>
            <h1 className={s.handle}>sruthi.biju <span aria-hidden="true">✦</span></h1>
            <Link to="/contact" className="btn small">Message</Link>
            <Link to="/about/walk" className="btn small teal">Walk my timeline <Icon name="arrow" size={14} /></Link>
          </div>
          <ul className={s.stats} aria-label="Profile stats">
            <li><strong>{posts.length}</strong> posts</li>
            <li><strong>8</strong> shops on the walk</li>
            <li><strong>88.4</strong> FM</li>
          </ul>
          <p className={s.realName}><strong>{site.owner}</strong> · AI engineer · Kochi, Kerala</p>
          <p className={s.bio}>{site.tagline}<br />{site.aboutIntro}</p>
          {more && site.about.map((p) => <p key={p.slice(0, 24)} className={s.bio}>{p}</p>)}
          <button type="button" className={s.more} aria-expanded={more} onClick={() => setMore((m) => !m)}>{more ? 'Less' : 'More about me'}</button>
          <p className={s.links}>
            {site.socials.map((l) => <a key={l.href} href={l.href} rel="noopener me" target="_blank">{l.label}</a>)}
          </p>
        </div>
      </header>

      <nav className={s.highlights} aria-label="Story highlights">
        {reel.map((x, i) => (
          <button key={x.id} type="button" onClick={() => setStory(i)} data-seen={seen.has(x.id) || undefined}>
            <span className={s.ring}><img src={x.image} alt="" loading="lazy" /></span>
            <span className={s.hlLabel}>{x.tag}</span>
          </button>
        ))}
      </nav>

      <div className={s.tabs} role="tablist" aria-label="Profile views">
        <button role="tab" type="button" aria-selected={tab === 'posts'} onClick={() => setTab('posts')}><span aria-hidden="true">▦</span> Posts</button>
        <button role="tab" type="button" aria-selected={tab === 'timeline'} onClick={() => setTab('timeline')}><span aria-hidden="true">☰</span> Timeline</button>
      </div>

      {tab === 'posts' ? (
        <ul className={s.grid} role="tabpanel" aria-label="Posts">
          {posts.map((x) => (
            <li key={x.id}>
              <button type="button" className={s.tile} onClick={() => openPost(x.id)} aria-label={`${x.title}, ${x.when}`}>
                <img src={x.image} alt={x.alt} loading="lazy" style={x.focus ? { objectPosition: x.focus } : undefined} />
                {x.photo && <span className={s.photoTag}>Photo</span>}
                <span className={s.hover}><strong>{x.title}</strong><small>{x.when}</small></span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <ol className={s.timeline} role="tabpanel" aria-label="Timeline">
          {stories.filter((x) => x.shop).map((x) => (
            <li key={x.id}>
              <img src={x.image} alt="" loading="lazy" />
              <div>
                <span className={s.when}>{x.when}</span>
                <strong>{x.title}</strong>
                <p>{x.caption}</p>
                <button type="button" className={s.more} onClick={() => openPost(x.id)}>Open post</button>
              </div>
            </li>
          ))}
        </ol>
      )}

      <section className={s.cta}>
        <p>{site.cta}</p>
        <Link to="/contact" className="btn">Get in touch</Link>
      </section>

      {postIndex >= 0 && (
        <StoryViewer list={posts} index={postIndex} mode="post" onIndex={(i) => openPost(posts[i].id)} onClose={() => openPost(null)} />
      )}
      {story !== null && (
        <StoryViewer list={reel} index={story} mode="story" onIndex={setStory} onClose={() => setStory(null)} />
      )}
    </div>
  )
}
