import { useEffect, useRef, useState } from 'react'
import { useStation } from '../lib/station'
import s from './RobotFace.module.css'

/** Interactive illustration: an original drawing, not footage of the real robot. */
export function RobotFace() {
  const { animate, play } = useStation()
  const [tracking, setTracking] = useState(false)
  const [blink, setBlink] = useState(false)
  const [target, setTarget] = useState({ x: 0.5, y: 0.5 })
  const stage = useRef<HTMLDivElement>(null)
  const blinkTimer = useRef<number>()

  const doBlink = () => {
    window.clearTimeout(blinkTimer.current)
    setBlink(true)
    play('click')
    blinkTimer.current = window.setTimeout(() => setBlink(false), animate ? 160 : 400)
  }
  useEffect(() => () => window.clearTimeout(blinkTimer.current), [])

  useEffect(() => {
    if (!animate) return
    const id = window.setInterval(() => {
      setBlink(true)
      window.setTimeout(() => setBlink(false), 140)
    }, 4200)
    return () => window.clearInterval(id)
  }, [animate])

  const onMove = (e: React.PointerEvent) => {
    if (!tracking) return
    const r = stage.current!.getBoundingClientRect()
    setTarget({ x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) })
  }
  const onKey = (e: React.KeyboardEvent) => {
    const step = 0.08
    const d: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
    if (d[e.key]) {
      e.preventDefault()
      if (!tracking) setTracking(true)
      setTarget((t) => ({ x: Math.max(0, Math.min(1, t.x + d[e.key][0])), y: Math.max(0, Math.min(1, t.y + d[e.key][1])) }))
    }
    if (e.key === 'b' || e.key === 'B') doBlink()
  }
  const reset = () => {
    setTracking(false)
    setTarget({ x: 0.5, y: 0.5 })
    setBlink(false)
    play('soft')
  }

  const gx = tracking ? (target.x - 0.5) * 2 : 0
  const gy = tracking ? (target.y - 0.5) * 2 : 0
  const headTurn = gx * 6

  return (
    <figure className={s.wrap}>
      <div
        ref={stage}
        className={s.stage}
        tabIndex={0}
        role="application"
        aria-label="Robot face illustration. Arrow keys move the gaze target, B blinks."
        onPointerMove={onMove}
        onPointerDown={(e) => { if (tracking) onMove(e) }}
        onKeyDown={onKey}
      >
        {tracking && <span className={s.target} style={{ left: `${target.x * 100}%`, top: `${target.y * 100}%` }} aria-hidden="true" />}
        <svg viewBox="0 0 64 64" shapeRendering="crispEdges" className={s.face} style={{ transform: `rotate(${headTurn * 0.3}deg) translateX(${headTurn * 0.4}px)` }} aria-hidden="true">
          <rect x="14" y="6" width="36" height="4" fill="#d9d4ee" />
          <rect x="10" y="10" width="44" height="34" fill="#efeaf9" />
          <rect x="6" y="18" width="4" height="18" fill="#8a84b8" />
          <rect x="54" y="18" width="4" height="18" fill="#8a84b8" />
          <rect x="4" y="22" width="4" height="10" fill="#ff89bd" />
          <rect x="56" y="22" width="4" height="10" fill="#ff89bd" />
          <rect x="14" y="44" width="36" height="6" fill="#d9d4ee" />
          <rect x="26" y="50" width="12" height="8" fill="#8a84b8" />
          <rect x="18" y="58" width="28" height="4" fill="#5d5790" />
          <rect x="30" y="2" width="4" height="4" fill="#76ffe0" />
          {/* eyes */}
          {[18, 36].map((x) => (
            <g key={x}>
              <rect x={x} y="18" width="10" height={blink ? 2 : 10} y-offset="0" fill="#1a1636" transform={blink ? 'translate(0 4)' : undefined} />
              {!blink && <rect x={x + 3 + gx * 2.5} y={21 + gy * 2.5} width="4" height="4" fill="#76ffe0" />}
              {!blink && <rect x={x + 3 + gx * 2.5} y={21 + gy * 2.5} width="1" height="1" fill="#ffffff" />}
            </g>
          ))}
          <rect x="16" y="32" width="4" height="2" fill="#ff89bd" opacity="0.7" />
          <rect x="44" y="32" width="4" height="2" fill="#ff89bd" opacity="0.7" />
          <rect x="27" y="36" width="10" height="2" fill="#1a1636" />
        </svg>
      </div>
      <div className={s.controls}>
        <button type="button" className="btn small" onClick={doBlink}>Blink</button>
        <button type="button" className="btn small teal" aria-pressed={tracking} onClick={() => { setTracking((t) => !t); play('click') }}>
          {tracking ? 'Tracking on' : 'Track gaze'}
        </button>
        <button type="button" className="btn small ghost" onClick={reset}>Reset</button>
      </div>
      <figcaption className={s.cap}>
        <strong>Interactive illustration.</strong> A drawn stand-in for the robot’s blink and face tracking. It follows your pointer or the arrow keys, and never uses your camera.
      </figcaption>
    </figure>
  )
}
