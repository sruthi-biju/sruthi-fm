import { useEffect, useRef } from 'react'
import { Icon } from './Icon'
import s from './Lightbox.module.css'

export interface Slide { title: string; caption: string; src?: string; alt?: string; credit?: string }

interface Props { slides: Slide[]; index: number; onIndex: (i: number) => void; onClose: () => void; theme: React.CSSProperties }

/** Accessible viewer: modal dialog, arrows, Escape, focus trap, focus return handled by caller. */
export function Lightbox({ slides, index, onIndex, onClose, theme }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const slide = slides[index]
  useEffect(() => {
    const d = ref.current!
    if (!d.open) d.showModal()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') onIndex((index + 1) % slides.length)
      if (e.key === 'ArrowLeft') onIndex((index - 1 + slides.length) % slides.length)
    }
    d.addEventListener('keydown', onKey)
    return () => d.removeEventListener('keydown', onKey)
  }, [index, slides.length, onIndex])
  return (
    <dialog ref={ref} className={s.dialog} style={theme} onClose={onClose} aria-labelledby="lb-title" onClick={(e) => { if (e.target === ref.current) ref.current.close() }}>
      <div className={s.inner}>
        <div className={s.top}>
          <h2 id="lb-title">{slide.title}</h2>
          <span className="mono" aria-live="polite">{index + 1} / {slides.length}</span>
          <button type="button" className={s.close} onClick={() => ref.current?.close()} autoFocus>
            <Icon name="close" /> Close
          </button>
        </div>
        <figure className={s.fig}>
          {slide.src ? <img src={slide.src} alt={slide.alt ?? ''} /> : <div className={s.plate}><span>{slide.title}</span><small>Awaiting the approved file</small></div>}
          <figcaption>{slide.caption}{slide.credit && <> · {slide.credit}</>}</figcaption>
        </figure>
        <div className={s.nav}>
          <button type="button" onClick={() => onIndex((index - 1 + slides.length) % slides.length)}><Icon name="back" /> Previous</button>
          <button type="button" onClick={() => onIndex((index + 1) % slides.length)}>Next <Icon name="arrow" /></button>
        </div>
      </div>
    </dialog>
  )
}
