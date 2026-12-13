import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { projects, site } from '../content'
import { ask, AskError } from '../lib/askClient'
import { localAnswer, OPENING, SUGGESTIONS, type GuideLink } from '../lib/localGuide'
import { useStation } from '../lib/station'
import { Icon } from './Icon'
import s from './MiniSruthi.module.css'

type Face = 'smile' | 'blink' | 'talk' | 'think' | 'cheer' | 'wave'
interface Msg { id: number; from: 'you' | 'mini'; text: string; links?: GuideLink[]; error?: string; retry?: string }

const STORE = 'sfm-chat'
const MAX = 500
const load = (): Msg[] => {
  try {
    return JSON.parse(sessionStorage.getItem(STORE) ?? '[]')
  } catch {
    return []
  }
}

const ERR: Record<AskError['kind'], string> = {
  offline: 'You seem to be offline.',
  timeout: 'The AI guide took too long to answer.',
  rate: 'Lots of questions at once. Give it a minute.',
  unavailable: 'The AI guide is unavailable right now.',
  cancelled: 'Cancelled.',
  bad: 'That question couldn’t be sent.',
}

export default function MiniSruthi({ onClose }: { onClose: () => void }) {
  const { animate, play } = useStation()
  const loc = useLocation()
  const [msgs, setMsgs] = useState<Msg[]>(load)
  const [text, setText] = useState('')
  const [waiting, setWaiting] = useState(false)
  const [face, setFace] = useState<Face>(msgs.length ? 'smile' : 'wave')
  const [consented, setConsented] = useState(site.askMode !== 'connected' || sessionStorage.getItem('sfm-ai-ok') === '1')
  const ctrl = useRef<AbortController | null>(null)
  const dialog = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const faceTimer = useRef<number>()
  const connected = site.askMode === 'connected'
  const slug = loc.pathname.match(/^\/(tech|branding|side-quests)\/([a-z0-9-]+)$/)?.[2]
  const projectSlug = projects.some((p) => p.slug === slug) ? slug : undefined

  useEffect(() => {
    sessionStorage.setItem(STORE, JSON.stringify(msgs.slice(-30)))
    list.current?.lastElementChild?.scrollIntoView({ block: 'end', behavior: animate ? 'smooth' : 'auto' })
  }, [msgs, animate])

  const setFaceFor = (f: Face, ms: number) => {
    window.clearTimeout(faceTimer.current)
    setFace(f)
    faceTimer.current = window.setTimeout(() => setFace('smile'), ms)
  }
  useEffect(() => {
    if (face === 'wave') setFaceFor('wave', 1600)
    return () => window.clearTimeout(faceTimer.current)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Idle blink pairs with smile only.
  useEffect(() => {
    if (!animate || waiting) return
    const id = window.setInterval(() => {
      setFace((f) => (f === 'smile' ? 'blink' : f))
      window.setTimeout(() => setFace((f) => (f === 'blink' ? 'smile' : f)), 160)
    }, 4200)
    return () => window.clearInterval(id)
  }, [animate, waiting])

  // Modal behaviour: focus in, Escape closes, Tab stays inside, page behind is inert.
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const root = document.getElementById('root')
    const siblings = root ? [...root.querySelectorAll(':scope > div > :not([data-ask-layer])')] : []
    siblings.forEach((el) => el.setAttribute('inert', ''))
    input.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
      if (e.key === 'Tab' && dialog.current) {
        const f = [...dialog.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), textarea, input')].filter((el) => el.offsetParent !== null)
        if (!f.length) return
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus() }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      siblings.forEach((el) => el.removeAttribute('inert'))
      document.removeEventListener('keydown', onKey)
      ctrl.current?.abort()
    }
  }, [onClose])

  const send = async (q: string) => {
    const question = q.trim().slice(0, MAX)
    if (!question || waiting) return
    setText('')
    const id = Date.now()
    setMsgs((m) => [...m, { id, from: 'you', text: question }])
    setWaiting(true)
    window.clearTimeout(faceTimer.current)
    setFace('think')
    play('click')
    ctrl.current = new AbortController()
    try {
      const a = await ask(question, projectSlug, ctrl.current.signal)
      setMsgs((m) => [...m, { id: id + 1, from: 'mini', text: a.answer, links: a.links }])
      setFaceFor(a.matched ? 'cheer' : 'talk', 1400)
      play(a.matched ? 'confirm' : 'soft')
    } catch (e) {
      const kind = e instanceof AskError ? e.kind : 'unavailable'
      if (kind !== 'cancelled') {
        setMsgs((m) => [...m, { id: id + 1, from: 'mini', text: ERR[kind], error: kind, retry: question }])
        play('error')
      }
      setFace('smile')
    } finally {
      setWaiting(false)
      ctrl.current = null
    }
  }

  const savedFallback = (q: string) => {
    const a = localAnswer(q, projects, { phone: site.phone, email: site.publicEmail, linkedin: site.linkedin })
    setMsgs((m) => [...m, { id: Date.now(), from: 'mini', text: `From my saved answers: ${a.answer}`, links: a.links }])
  }

  const clear = () => {
    ctrl.current?.abort()
    setMsgs([])
    sessionStorage.removeItem(STORE)
    setFaceFor('wave', 1200)
    input.current?.focus()
  }

  return (
    <div className={s.layer} data-ask-layer>
      <div className={s.scrim} onClick={onClose} aria-hidden="true" />
      <div ref={dialog} className={s.drawer} role="dialog" aria-modal="true" aria-labelledby="ask-title" aria-describedby="ask-mode">
        <header className={s.head}>
          <img className={`sprite ${s.avatar}`} src={`/art/${face}-256.webp`} alt="" width={256} height={256} />
          <div className={s.titles}>
            <h2 id="ask-title">Ask Mini Sruthi</h2>
            <p id="ask-mode" className={s.mode}>{connected ? 'Mini Sruthi · AI guide' : 'Portfolio guide · saved answers'}</p>
          </div>
          <button type="button" className={s.close} onClick={onClose}><Icon name="close" /> Close</button>
        </header>

        {!consented ? (
          <div className={s.consent}>
            <h3>Before we chat</h3>
            <p>If you continue, your question and relevant public portfolio text will be sent to an AI provider to generate a reply. Please leave out private details. You can use saved answers instead.</p>
            <div className={s.row}>
              <button type="button" className="btn" onClick={() => { sessionStorage.setItem('sfm-ai-ok', '1'); setConsented(true) }}>Continue</button>
              <Link to="/work" className="btn ghost">Browse work instead</Link>
            </div>
          </div>
        ) : (
          <>
            <ol className={s.log} ref={list} aria-live="polite" aria-relevant="additions">
              <li className={s.mini}>
                <p>{OPENING}</p>
              </li>
              {msgs.map((m) => (
                <li key={m.id} className={m.from === 'you' ? s.you : s.mini} data-error={m.error || undefined}>
                  <span className="visually-hidden">{m.from === 'you' ? 'You:' : 'Mini Sruthi:'}</span>
                  <p>{m.text}</p>
                  {m.links && m.links.length > 0 && (
                    <div className={s.links}>
                      {m.links.map((l) => /^(https?:|mailto:|tel:)/.test(l.href)
                        ? <a key={l.href + l.label} href={l.href} className={s.linkBtn} rel="noopener" target={l.href.startsWith('http') ? '_blank' : undefined}>{l.label} <Icon name="arrow" size={14} /></a>
                        : <Link key={l.href + l.label} to={l.href} className={s.linkBtn}>{l.label} <Icon name="arrow" size={14} /></Link>)}
                    </div>
                  )}
                  {m.retry && (
                    <div className={s.links}>
                      <button type="button" className={s.linkBtn} onClick={() => void send(m.retry!)}>Try again</button>
                      <button type="button" className={s.linkBtn} onClick={() => savedFallback(m.retry!)}>Use saved answers</button>
                    </div>
                  )}
                </li>
              ))}
              {waiting && (
                <li className={s.mini} aria-label="Mini Sruthi is thinking">
                  <p className={s.dots}><span>.</span><span>.</span><span>.</span></p>
                  <button type="button" className={s.linkBtn} onClick={() => ctrl.current?.abort()}>Cancel</button>
                </li>
              )}
            </ol>
            <div className={s.suggest} aria-label="Suggested questions" role="group">
              {SUGGESTIONS.map((q) => (
                <button key={q} type="button" onClick={() => void send(q)} disabled={waiting}>{q}</button>
              ))}
            </div>
            <form className={s.composer} onSubmit={(e) => { e.preventDefault(); void send(text) }}>
              <label htmlFor="ask-input" className="visually-hidden">Your question</label>
              <textarea
                id="ask-input"
                ref={input}
                rows={1}
                value={text}
                maxLength={MAX}
                placeholder="Ask a question…"
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send(text) } }}
              />
              <button type="submit" className={s.send} disabled={waiting || !text.trim()}><Icon name="send" /><span className="visually-hidden">Send</span></button>
            </form>
            <div className={s.foot}>
              <span>{text.length > MAX - 60 ? `${MAX - text.length} characters left` : connected ? 'Answers come from Sruthi’s published notes.' : 'This guide matches your question to saved project answers in your browser. It does not send your message to an AI provider. Clear the conversation to remove it from this tab.'}</span>
              {msgs.length > 0 && <button type="button" onClick={clear}>Clear conversation</button>}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
