import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import type { Story } from '../content/lane'
import { useStation } from '../lib/station'
import { Icon } from './Icon'
import s from './StoryViewer.module.css'

const STORY_MS = 6000

/**
 * One viewer for both a post (mode "post": image beside its caption) and a
 * highlight (mode "story": full-height card with progress bars that advance).
 */
export function StoryViewer({ list, index, mode, onIndex, onClose }: { list: Story[]; index: number; mode: 'post' | 'story'; onIndex: (i: number) => void; onClose: () => void }) {
  const st = list[index]
  const { animate } = useStation()
  const close = useRef<HTMLButtonElement>(null)
  const [held, setHeld] = useState(false)
  const opener = useRef<Element | null>(null)

  useEffect(() => {
    opener.current = document.activeElement
    close.current?.focus()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prevOverflow; (opener.current as HTMLElement | null)?.focus?.() }
  }, [])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') next()
      else if (e.key === 'ArrowLeft') prev()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })

  useEffect(() => {
    if (mode !== 'story' || !animate || held) return
    const t = window.setTimeout(() => (index < list.length - 1 ? onIndex(index + 1) : onClose()), STORY_MS)
    return () => clearTimeout(t)
  }, [mode, animate, held, index, list.length, onIndex, onClose])

  const next = () => (index < list.length - 1 ? onIndex(index + 1) : mode === 'story' && onClose())
  const prev = () => index > 0 && onIndex(index - 1)

  return createPortal(
    <div className={s.scrim} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={s.box} data-mode={mode} role="dialog" aria-modal="true" aria-labelledby="sv-title">
        {mode === 'story' && (
          <div className={s.bars} aria-hidden="true">
            {list.map((x, i) => (
              <span key={x.id} data-state={i < index ? 'done' : i === index ? 'now' : 'next'}>
                <i style={{ animationDuration: `${STORY_MS}ms`, animationPlayState: held || !animate ? 'paused' : 'running' }} key={`${x.id}-${index}`} />
              </span>
            ))}
          </div>
        )}
        <figure className={s.media} onPointerDown={() => setHeld(true)} onPointerUp={() => setHeld(false)} onPointerLeave={() => setHeld(false)}>
          <img key={st.image} src={st.image} alt={st.alt} />
          <figcaption className={s.badge}>{st.photo ? 'Photo' : 'Illustration'}</figcaption>
          {mode === 'story' && (
            <>
              <button type="button" className={s.tapPrev} onClick={prev} aria-label="Previous story" disabled={index === 0} />
              <button type="button" className={s.tapNext} onClick={next} aria-label="Next story" />
            </>
          )}
        </figure>
        <div className={s.side}>
          <header className={s.head}>
            <img src="/lane/me.webp" alt="" width={40} height={40} className={s.avatar} />
            <span><strong>sruthi.biju</strong><small>{st.tag}</small></span>
            <button ref={close} type="button" className={s.close} onClick={onClose} aria-label="Close"><Icon name="close" size={18} /></button>
          </header>
          <div className={s.body}>
            <p className={s.when}>{st.when}</p>
            <h2 id="sv-title" className={s.title}>{st.title}</h2>
            <p className={s.caption}>{st.caption}</p>
            <div className={s.links}>
              {st.link && <Link to={st.link.href} className="btn small teal">{st.link.label} <Icon name="arrow" size={14} /></Link>}
              {st.shop && <Link to={`/about/walk?shop=${st.id}`} className="btn small ghost">Visit the {st.shop.name}</Link>}
            </div>
          </div>
          {mode === 'post' && (
            <nav className={s.nav} aria-label="More posts">
              <button type="button" onClick={prev} disabled={index === 0}><Icon name="back" size={16} /> Newer</button>
              <span>{index + 1} / {list.length}</span>
              <button type="button" onClick={next} disabled={index === list.length - 1}>Older <Icon name="arrow" size={16} /></button>
            </nav>
          )}
        </div>
      </div>
    </div>
  , document.body)
}
