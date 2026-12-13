import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import * as G from '../lib/deadAir'
import { buildScene, COL, ROOF, ROWS } from '../lib/deadAirArt'
import { useStation } from '../lib/station'
import { Icon } from './Icon'
import s from './DeadAir.module.css'

type Action = { t: 'move'; dx: number } | { t: 'to'; x: number } | { t: 'scan' } | { t: 'reset' } | { t: 'next' } | { t: 'step'; target: number }

function reducer(st: G.GameState, a: Action): G.GameState {
  switch (a.t) {
    case 'move': return G.move(st, a.dx)
    case 'to': return G.moveTo(st, a.x)
    case 'step': return st.x === a.target ? st : G.moveTo(st, st.x + Math.sign(a.target - st.x))
    case 'scan': return G.scan(st)
    case 'next': return G.moveToNextSignal(st)
    case 'reset': return G.initialState()
  }
}

const TYPING = /^(INPUT|TEXTAREA|SELECT)$/

export default function DeadAir() {
  const { animate, reducedMotion, play } = useStation()
  const navigate = useNavigate()
  const [st, dispatch] = useReducer(reducer, undefined, G.initialState)
  const [target, setTarget] = useState(G.START)
  const [intro, setIntro] = useState(!reducedMotion)
  const canvas = useRef<HTMLCanvasElement>(null)
  const wrap = useRef<HTMLDivElement>(null)
  const scene = useMemo(buildScene, [])
  const tick = useRef(0)
  const [cols, setCols] = useState(G.WIDTH)
  const found = G.foundCount(st)

  // Static wipe: the skyline dissolves into characters, then the game starts.
  useEffect(() => {
    if (!intro) return
    const t = window.setTimeout(() => setIntro(false), 700)
    return () => window.clearTimeout(t)
  }, [intro])

  // Walk one column at a time towards the tap target. Reduced motion jumps straight there.
  useEffect(() => {
    if (st.x === target) return
    if (!animate) {
      dispatch({ t: 'to', x: target })
      return
    }
    const id = window.setTimeout(() => dispatch({ t: 'step', target }), 70)
    return () => window.clearTimeout(id)
  }, [st.x, target, animate])

  const walk = useCallback((dx: number) => {
    dispatch({ t: 'move', dx })
    setTarget((t) => G.clampX(t + dx))
  }, [])
  const doScan = useCallback(() => {
    dispatch({ t: 'scan' })
  }, [])
  useEffect(() => setTarget(st.x), [st.found]) // eslint-disable-line react-hooks/exhaustive-deps

  // Sound for discoveries.
  const prevFound = useRef(0)
  useEffect(() => {
    if (found > prevFound.current) play(found === 3 ? 'success' : 'confirm')
    prevFound.current = found
  }, [found, play])

  // Keys only while the game is mounted, never while typing, Space never hijacked from buttons/links.
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (TYPING.test(el.tagName) || el.isContentEditable || e.altKey || e.ctrlKey || e.metaKey) return
      const onControl = el.tagName === 'BUTTON' || el.tagName === 'A'
      const k = e.key
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') { e.preventDefault(); walk(-1) }
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') { e.preventDefault(); walk(1) }
      else if ((k === ' ' && !onControl) || k === 's' || k === 'S') { e.preventDefault(); doScan() }
      else if (k === 'Escape') { e.preventDefault(); navigate('/side-quests') }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [walk, doScan, navigate])

  // Pan on narrow screens: show as many columns as fit legibly.
  useEffect(() => {
    const el = wrap.current!
    const ro = new ResizeObserver(() => setCols(Math.max(30, Math.min(G.WIDTH, Math.floor(el.clientWidth / 11)))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const viewStart = Math.max(0, Math.min(G.WIDTH - cols, st.x - Math.floor(cols / 2)))

  // Draw.
  const draw = useCallback(() => {
    const c = canvas.current
    if (!c) return
    const g = c.getContext('2d')!
    const cw = 12, chh = 20, dpr = Math.min(2, window.devicePixelRatio || 1)
    const W = cols * cw, H = ROWS * chh
    if (c.width !== W * dpr) { c.width = W * dpr; c.height = H * dpr }
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.fillStyle = '#0c0a24'
    g.fillRect(0, 0, W, H)
    g.font = `20px ${getComputedStyle(document.documentElement).getPropertyValue('--font-mono') || 'monospace'}`
    g.textBaseline = 'top'
    const t = tick.current
    for (let y = 0; y < ROWS; y++) for (let i = 0; i < cols; i++) {
      const x = viewStart + i
      let { ch, c: col } = scene[y][x]
      if (intro) { ch = '!#%*/:;=+'[(x * 7 + y * 13 + t * 5) % 9]; col = (x + y + t) % 4 ? COL.dim : COL.teal }
      if (ch !== ' ') { g.fillStyle = col; g.fillText(ch, i * cw, y * chh) }
    }
    if (!intro) {
      if (animate) {
        g.fillStyle = 'rgba(118, 130, 220, 0.35)'
        for (let k = 0; k < 60; k++) {
          const x = (k * 37 + Math.floor(t / 2)) % cols, y = (k * 17 + t) % (ROOF - 1)
          g.fillText('/', x * cw, y * chh)
        }
      }
      G.SIGNALS.forEach((sx, i) => {
        const vx = (sx - viewStart) * cw
        if (vx < -40 || vx > W) return
        const on = st.found[i]
        g.fillStyle = on ? COL.teal : COL.coral
        g.fillText(on ? '((+))' : ' (*) ', vx - 2 * cw, 12 * chh)
        g.fillStyle = COL.paper
        g.fillText('0' + (i + 1), vx - cw * 0.5, 11 * chh)
      })
      const px = (st.x - viewStart) * cw
      g.fillStyle = '#0c0a24'
      g.fillRect(px - 2, (ROOF - 1) * chh, cw + 4, chh)
      g.fillStyle = COL.yellow
      g.fillText('@', px, (ROOF - 1) * chh)
      if (st.x === G.START && G.foundCount(st) === 0) {
        g.fillStyle = '#0c0a24'
        g.fillRect(px - cw - 2, (ROOF - 2) * chh, cw * 3 + 4, chh)
        g.fillStyle = COL.yellow
        g.fillText('YOU', px - cw, (ROOF - 2) * chh)
      }
      if (G.foundCount(st) === 3) {
        g.fillStyle = COL.yellow
        const msg = '(( ON AIR  88.4 FM ))'
        g.fillText(msg, Math.max(0, (W - msg.length * cw) / 2), 3 * chh + (Math.floor(t / 6) % 2) * 2)
      }
    }
  }, [cols, viewStart, scene, intro, animate, st])

  useEffect(() => {
    void document.fonts?.ready.then(draw)
  }, [draw])
  useEffect(() => {
    draw()
    if (!animate && !intro) return
    const id = window.setInterval(() => { tick.current++; draw() }, 90)
    return () => window.clearInterval(id)
  }, [draw, animate, intro])

  const onTap = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const col = viewStart + Math.floor(((e.clientX - r.left) / r.width) * cols)
    setTarget(G.clampX(col))
    if (!animate) dispatch({ t: 'to', x: col })
  }

  const replay = () => { dispatch({ t: 'reset' }); setTarget(G.START); play('soft') }

  return (
    <div className={s.game}>
      <header className={s.top}>
        <span className={s.bar} aria-hidden="true" />
        <h1 className={s.title}>(( Dead air ))</h1>
        <span className={s.bar} aria-hidden="true" />
        <Link to="/side-quests" className={s.exit}><Icon name="close" /> Exit game</Link>
      </header>
      <div className={s.frame} ref={wrap}>
        <canvas
          ref={canvas}
          className={s.canvas}
          onPointerDown={onTap}
          role="img"
          aria-label={`Rooftop at night drawn in characters. You are the @ at column ${st.x + 1} of 80. ${found} of 3 signals restored.`}
        />
      </div>
      <div className={s.status}>
        <p className={s.msg} role="status" aria-live="polite">&gt; {intro ? 'Static on every channel…' : st.message}</p>
        <p className={s.count}>{st.done ? 'ON AIR' : `${found} / 3 signals`}</p>
      </div>
      <div className={s.controls}>
        <button type="button" className={s.pad} onClick={() => walk(-1)} aria-label="Move left"><Icon name="back" size={26} /></button>
        <button type="button" className={`${s.pad} ${s.scan}`} onClick={doScan}>Scan</button>
        <button type="button" className={s.pad} onClick={() => walk(1)} aria-label="Move right"><Icon name="arrow" size={26} /></button>
        <button type="button" className={s.alt} onClick={() => { dispatch({ t: 'next' }); setTarget(G.nearestMissing(st) ?? st.x) }} disabled={st.done}>
          Move to next signal
        </button>
      </div>
      <p className={s.help}>Tap the roof to walk · ← → or A D to move · Space or S to scan · Esc to leave. Every project stays reachable without playing.</p>
      {st.done && (
        <div className={s.win}>
          <h2>Sruthi FM is back ON AIR</h2>
          <p>Tech, Branding and Side quests are broadcasting again. Thanks for walking the rooftops.</p>
          <div className={s.winBtns}>
            <Link to="/" className="btn yellow">Back to studio</Link>
            <button type="button" className="btn teal" onClick={replay}>Replay</button>
            <Link to="/work" className="btn ghost">Browse all work</Link>
          </div>
        </div>
      )}
    </div>
  )
}
