import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { projects, site } from '../content'
import { ask, AskError } from '../lib/askClient'
import { localAnswer, OPENING, type GuideLink, type Mood } from '../lib/localGuide'
import { useStation } from '../lib/station'
import { Icon } from './Icon'
import s from './MiniSruthi.module.css'

/**
 * Mini Sruthi as a story-game scene: she stands in front of the Kochi backdrop, speaks in a
 * bubble with her name on it, and you answer by picking one of the options, like a chapter of
 * an interactive story. Her expression and the little effects around her follow her mood.
 */

type Face = 'smile' | 'blink' | 'talk' | 'think' | 'cheer' | 'wave'
interface Msg { id: number; from: 'you' | 'mini'; text: string; links?: GuideLink[]; mood?: Mood; error?: string; retry?: string }

const STORE = 'sfm-chat'
const MAX = 500

/** What visitors can say. The first screen offers the first few; later screens offer the ones not asked yet. */
const POOL = [
  'Hi Mini Sruthi! 👋',
  'Show me the robot',
  'Which project features a fox tailor?',
  'How can I reach Sruthi?',
  'What brands has she designed?',
  'Who is Sruthi?',
  'What are the side quests?',
  'Tell me a joke',
  'What’s the weather in Kochi?',
  'How does Finwoven handle a correction?',
  'Can I explore Career Atlas without a camera?',
  'I love this site!',
]

const FACE: Record<Mood, Face> = { neutral: 'smile', happy: 'blink', excited: 'cheer', loved: 'smile', sad: 'think', curious: 'think', laugh: 'blink' }
const FACES: Face[] = ['smile', 'blink', 'talk', 'think', 'cheer', 'wave']

const ERR: Record<AskError['kind'], string> = {
  offline: 'You seem to be offline.',
  timeout: 'The AI guide took too long to answer.',
  rate: 'Lots of questions at once. Give it a minute.',
  unavailable: 'The AI guide is unavailable right now.',
  cancelled: 'Cancelled.',
  bad: 'That question couldn’t be sent.',
}

const load = (): Msg[] => {
  try { return JSON.parse(sessionStorage.getItem(STORE) ?? '[]') } catch { return [] }
}

export default function MiniSruthi({ onClose }: { onClose: () => void }) {
  const { animate, play } = useStation()
  const loc = useLocation()
  const [msgs, setMsgs] = useState<Msg[]>(load)
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(false)
  const [history, setHistory] = useState(false)
  const [waiting, setWaiting] = useState(false)
  const [face, setFace] = useState<Face>('wave')
  const [fx, setFx] = useState<{ mood: Mood; key: number } | null>(null)
  const [consented, setConsented] = useState(site.askMode !== 'connected' || sessionStorage.getItem('sfm-ai-ok') === '1')
  const ctrl = useRef<AbortController | null>(null)
  const dialog = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const firstChoice = useRef<HTMLElement | null>(null)
  const setFirst = (i: number, ok: boolean) => (el: HTMLElement | null) => { if (i === 0 && ok && el) firstChoice.current = el }
  const timers = useRef<number[]>([])
  const connected = site.askMode === 'connected'
  const slug = loc.pathname.match(/^\/(tech|branding|side-quests)\/([a-z0-9-]+)$/)?.[2]
  const projectSlug = projects.some((p) => p.slug === slug) ? slug : undefined

  const lastMini = [...msgs].reverse().find((m) => m.from === 'mini')
  const line: Msg = lastMini ?? { id: 0, from: 'mini', text: OPENING, mood: 'excited' }
  const lastYou = [...msgs].reverse().find((m) => m.from === 'you')

  useEffect(() => { sessionStorage.setItem(STORE, JSON.stringify(msgs.slice(-30))) }, [msgs])

  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  const later = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, ms)) }

  /** She talks for a moment (mouth flaps), then settles into the face for her mood. */
  const speak = (mood: Mood) => {
    clearTimers()
    const settle = FACE[mood]
    if (animate) {
      const flaps = 5
      for (let i = 0; i < flaps; i++) later(i * 170, () => setFace(i % 2 ? 'smile' : 'talk'))
      later(flaps * 170, () => setFace(settle))
    } else setFace(settle)
    if (mood !== 'neutral') {
      setFx({ mood, key: Date.now() })
      later(animate ? 4200 : 3000, () => setFx(null))
    } else setFx(null)
  }

  // Greet on open.
  useEffect(() => {
    setFace('wave')
    setFx({ mood: msgs.length ? 'happy' : 'excited', key: 1 })
    later(1600, () => { setFace(FACE[line.mood ?? 'neutral']); setFx(null) })
    // Preload every face so expression changes never flash.
    FACES.forEach((f) => { const i = new Image(); i.src = `/art/${f}.webp?v=2` })
    return clearTimers
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Idle blink while she rests on her neutral smile.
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
    firstChoice.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose() }
      if (e.key === 'Tab' && dialog.current) {
        const f = [...dialog.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input')].filter((el) => el.offsetParent !== null)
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

  useEffect(() => { if (typing) input.current?.focus() }, [typing])

  const send = async (q: string) => {
    const question = q.trim().slice(0, MAX)
    if (!question || waiting) return
    setText(''); setTyping(false)
    const id = Date.now()
    setMsgs((m) => [...m, { id, from: 'you', text: question }])
    setWaiting(true)
    clearTimers()
    setFace('think')
    setFx({ mood: 'curious', key: id })
    play('click')
    ctrl.current = new AbortController()
    try {
      const a = await ask(question, projectSlug, ctrl.current.signal)
      const mood: Mood = a.mood ?? (a.matched ? 'happy' : 'sad')
      setMsgs((m) => [...m, { id: id + 1, from: 'mini', text: a.answer, links: a.links, mood }])
      speak(mood)
      play(mood === 'sad' ? 'soft' : 'confirm')
    } catch (e) {
      const kind = e instanceof AskError ? e.kind : 'unavailable'
      if (kind !== 'cancelled') {
        setMsgs((m) => [...m, { id: id + 1, from: 'mini', text: ERR[kind], error: kind, retry: question, mood: 'sad' }])
        speak('sad')
        play('error')
      } else { setFace('smile'); setFx(null) }
    } finally {
      setWaiting(false)
      ctrl.current = null
      requestAnimationFrame(() => firstChoice.current?.focus())
    }
  }

  const savedFallback = (q: string) => {
    const a = localAnswer(q, projects, { phone: site.phone, email: site.publicEmail, linkedin: site.linkedin })
    setMsgs((m) => [...m, { id: Date.now(), from: 'mini', text: `From my saved answers: ${a.answer}`, links: a.links, mood: a.mood ?? 'happy' }])
    speak(a.mood ?? 'happy')
  }

  const restart = () => {
    ctrl.current?.abort()
    setMsgs([]); sessionStorage.removeItem(STORE); setHistory(false)
    setFace('wave'); setFx({ mood: 'excited', key: Date.now() })
    later(1600, () => { setFace('cheer'); setFx(null) })
  }

  // The options under her line: where her answer points, then things you could say next.
  const asked = useMemo(() => new Set(msgs.filter((m) => m.from === 'you').map((m) => m.text)), [msgs])
  const sayNext = POOL.filter((q) => !asked.has(q) && !(msgs.length && q.startsWith('Hi ')))
  const goLinks = (line.links ?? []).slice(0, 2)
  const nextShown = sayNext.slice(0, msgs.length ? Math.max(2, 3 - goLinks.length) : 4)

  return (
    <div className={s.layer} data-ask-layer>
      <div className={s.scrim} onClick={onClose} aria-hidden="true" />
      <div ref={dialog} className={s.stage} role="dialog" aria-modal="true" aria-labelledby="ask-title" aria-describedby="ask-mode" data-anim={animate || undefined}>
        <picture className={s.bg} aria-hidden="true">
          <source media="(max-width: 720px)" srcSet="/art/chat-bg-960.webp" />
          <img src="/art/chat-bg.webp" alt="" />
        </picture>

        <header className={s.top}>
          <div className={s.titles}>
            <h2 id="ask-title">Mini Sruthi</h2>
            <p id="ask-mode">{connected ? 'AI guide' : 'Chapter 1 · Saved answers'}</p>
          </div>
          <div className={s.tools}>
            <button type="button" className={s.tool} onClick={() => setHistory((h) => !h)} aria-pressed={history} disabled={!msgs.length}>Log</button>
            <button type="button" className={s.tool} onClick={onClose}><Icon name="close" size={18} /><span className="visually-hidden">Close</span></button>
          </div>
        </header>

        <div className={s.hero} aria-hidden="true">
          <div className={s.heroBox}>
            <span className={s.halo} data-mood={fx?.mood ?? line.mood ?? 'neutral'} />
            <img className={`sprite ${s.me}`} data-face={face} src={`/art/${face}.webp?v=2`} alt="" width={512} height={512} />
            {fx && <Effects key={fx.key} mood={fx.mood} />}
          </div>
        </div>

        {!consented ? (
          <div className={s.panel}>
            <div className={s.bubble}>
              <span className={s.name}>Before we chat</span>
              <p>If you continue, your question and relevant public portfolio text will be sent to an AI provider to generate a reply. Please leave out private details.</p>
            </div>
            <div className={s.choices}>
              <button type="button" className={s.choice} onClick={() => { sessionStorage.setItem('sfm-ai-ok', '1'); setConsented(true) }}>Continue<span aria-hidden="true">›</span></button>
              <Link to="/work" className={s.choice}>Browse work instead<span aria-hidden="true">›</span></Link>
            </div>
          </div>
        ) : (
          <div className={s.panel}>
            {lastYou && !waiting && <p className={s.you}><span>You</span> {lastYou.text}</p>}
            <div className={s.bubble} aria-live="polite">
              <span className={s.name}>Mini Sruthi</span>
              {waiting ? (
                <p className={s.dots} aria-label="Mini Sruthi is thinking"><span>.</span><span>.</span><span>.</span></p>
              ) : (
                <p>{line.text}</p>
              )}
            </div>

            {waiting ? (
              <div className={s.choices}>
                <button type="button" className={s.choice} onClick={() => ctrl.current?.abort()}>Never mind<span aria-hidden="true">›</span></button>
              </div>
            ) : typing ? (
              <form className={s.compose} onSubmit={(e) => { e.preventDefault(); void send(text) }}>
                <label htmlFor="ask-input" className="visually-hidden">Your question</label>
                <input id="ask-input" ref={input} value={text} maxLength={MAX} placeholder="Say something to Mini Sruthi…" onChange={(e) => setText(e.target.value)} autoComplete="off" />
                <div className={s.composeRow}>
                  <button type="button" className={s.choice} data-small onClick={() => setTyping(false)}>Back</button>
                  <button type="submit" className={s.choice} data-small data-go disabled={!text.trim()}>Say it<span aria-hidden="true">›</span></button>
                </div>
              </form>
            ) : (
              <div className={s.choices} role="group" aria-label="What do you say?">
                {line.retry ? (
                  <>
                    <button type="button" ref={setFirst(0, true)} className={s.choice} onClick={() => void send(line.retry!)}>Try again<span aria-hidden="true">›</span></button>
                    <button type="button" className={s.choice} onClick={() => savedFallback(line.retry!)}>Use saved answers<span aria-hidden="true">›</span></button>
                  </>
                ) : null}
                {goLinks.map((l, i) => /^(https?:|mailto:|tel:)/.test(l.href)
                  ? <a key={l.href + l.label} href={l.href} className={s.choice} data-go rel="noopener" target={l.href.startsWith('http') ? '_blank' : undefined}>{l.label}<span aria-hidden="true">↗</span></a>
                  : <Link key={l.href + l.label} to={l.href} className={s.choice} data-go ref={setFirst(i, !line.retry)}>{l.label}<span aria-hidden="true">›</span></Link>)}
                {nextShown.map((q, i) => (
                  <button key={q} type="button" ref={setFirst(i, !goLinks.length && !line.retry)} className={s.choice} onClick={() => void send(q)}>{q}<span aria-hidden="true">›</span></button>
                ))}
                <button type="button" className={s.choice} data-alt onClick={() => setTyping(true)}>✎ Say something else…</button>
              </div>
            )}
          </div>
        )}

        {history && (
          <div className={s.history} role="region" aria-label="Conversation log">
            <div className={s.historyHead}>
              <h3>Conversation log</h3>
              <button type="button" className={s.tool} onClick={() => setHistory(false)}>Close log</button>
            </div>
            <ol>
              <li><b>Mini Sruthi</b> {OPENING}</li>
              {msgs.map((m) => <li key={m.id} data-you={m.from === 'you' || undefined}><b>{m.from === 'you' ? 'You' : 'Mini Sruthi'}</b> {m.text}</li>)}
            </ol>
            <p className={s.note}>{connected ? 'Answers come from Sruthi’s published notes.' : 'Mini Sruthi matches what you say to answers Sruthi wrote, right here in your browser. Nothing is sent to an AI provider.'}</p>
            <button type="button" className={s.choice} data-small onClick={restart}>Start a new chapter</button>
          </div>
        )}
      </div>
    </div>
  )
}

/** Little bursts around her that match her mood. Pure decoration. */
function Effects({ mood }: { mood: Mood }) {
  const spots = [
    { x: 12, y: 18, d: 0 }, { x: 82, y: 12, d: 0.25 }, { x: 90, y: 44, d: 0.5 }, { x: 6, y: 52, d: 0.7 }, { x: 70, y: 2, d: 0.9 }, { x: 28, y: 0, d: 1.1 },
  ]
  if (mood === 'sad') {
    return (
      <span className={s.fx} data-mood="sad">
        <span className={s.cloud}><i /><i /><i /><i /></span>
        {[30, 44, 58, 70].map((x, i) => <span key={x} className={s.drop} style={{ left: `${x}%`, animationDelay: `${i * 0.22}s` }} />)}
      </span>
    )
  }
  const glyph = mood === 'loved' ? <Heart /> : mood === 'curious' ? <span className={s.q}>?</span> : mood === 'laugh' ? <span className={s.ha}>ha!</span> : <Star />
  const n = mood === 'curious' ? 3 : mood === 'laugh' ? 4 : 6
  return (
    <span className={s.fx} data-mood={mood}>
      {spots.slice(0, n).map((p, i) => (
        <span key={i} className={s.spark} style={{ left: `${p.x}%`, top: `${p.y}%`, animationDelay: `${p.d}s`, ['--s' as string]: `${0.7 + ((i * 37) % 5) / 10}` }}>{glyph}</span>
      ))}
    </span>
  )
}

function Star() {
  return (
    <svg viewBox="0 0 10 10" width="100%" height="100%" shapeRendering="crispEdges">
      <path d="M4 0h2v3h1v1h3v2H7v1H6v3H4V7H3V6H0V4h3V3h1z" fill="#ffe36b" />
      <path d="M4 4h2v2H4z" fill="#fffbe0" />
    </svg>
  )
}

function Heart() {
  return (
    <svg viewBox="0 0 11 10" width="100%" height="100%" shapeRendering="crispEdges">
      <path d="M1 1h3v1h1v1h1V2h1V1h3v1h1v3h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V2h1z" fill="#ff5c9a" />
      <path d="M2 2h2v1H3v1H2z" fill="#ffd1e4" />
    </svg>
  )
}
