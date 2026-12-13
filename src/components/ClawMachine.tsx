import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'
import { useStation } from '../lib/station'
import s from './ClawMachine.module.css'

export interface Prize { slug: string; title: string; kind: string; href: string; icon: string; color: string; x: number }

type Phase = 'idle' | 'down' | 'up' | 'carry' | 'drop'

const CHUTE = 0.1
const REACH = 0.075

/**
 * A claw machine that hands out side quests. Move the claw, drop it, and
 * whatever it grabs rolls out of the chute. Arrow keys move, Space or Enter drops.
 */
export function ClawMachine({ prizes, onWin }: { prizes: Prize[]; onWin: (p: Prize | null, note: string) => void }) {
  const { animate, play } = useStation()
  const [x, setX] = useState(0.5)
  const [phase, setPhase] = useState<Phase>('idle')
  const [held, setHeld] = useState<Prize | null>(null)
  const [closed, setClosed] = useState(false)
  const [out, setOut] = useState<string | null>(null)
  const timers = useRef<number[]>([])
  const hold = useRef<number>()
  const xRef = useRef(x)
  xRef.current = x
  const busy = phase !== 'idle'

  useEffect(() => () => { timers.current.forEach(clearTimeout); clearInterval(hold.current) }, [])

  const later = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, animate ? ms : 0)) }
  const move = (d: number) => { if (!busy) setX((v) => Math.max(0.16, Math.min(0.92, v + d))) }
  const startHold = (d: number) => { move(d); clearInterval(hold.current); hold.current = window.setInterval(() => move(d), 40) }
  const stopHold = () => clearInterval(hold.current)

  const drop = () => {
    if (busy) return
    stopHold()
    play('click')
    setOut(null)
    setPhase('down')
    const at = xRef.current
    const target = prizes.reduce<Prize | null>((best, p) => (Math.abs(p.x - at) < REACH && (!best || Math.abs(p.x - at) < Math.abs(best.x - at)) ? p : best), null)
    const dist = target ? Math.abs(target.x - at) : 1
    // A centred grab always holds. An edge grab slips about half the time.
    const holds = !!target && (dist < REACH * 0.55 || Math.random() < 0.5)
    later(800, () => {
      setClosed(true)
      if (target) setHeld(target)
      later(250, () => {
        setPhase('up')
        if (target && !holds) {
          later(300, () => { setHeld(null); play('soft') })
          later(800, () => { setClosed(false); setPhase('idle'); onWin(null, `Almost. ${target.title} slipped out of the claw. Line it up under the middle and try again.`) })
          return
        }
        later(800, () => {
          if (!target) { setClosed(false); setPhase('idle'); onWin(null, 'The claw came up empty. Line it up over a prize and drop again.'); return }
          setPhase('carry')
          setX(CHUTE)
          later(900, () => {
            setPhase('drop')
            setClosed(false)
            setHeld(null)
            setOut(target.slug)
            play('confirm')
            onWin(target, '')
            later(500, () => { setPhase('idle'); setX(0.5) })
          })
        })
      })
    })
  }

  return (
    <div className={s.machine} data-anim={animate || undefined}>
      <div className={s.marquee} aria-hidden="true"><span>CLAW</span><i /><i /><i /><i /><i /></div>
      <div
        className={s.glass}
        tabIndex={0}
        role="application"
        aria-roledescription="claw machine"
        aria-label="Claw machine. Left and right arrows move the claw. Space or Enter drops it."
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') { e.preventDefault(); move(-0.05) }
          else if (e.key === 'ArrowRight') { e.preventDefault(); move(0.05) }
          else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); drop() }
        }}
      >
        <div className={s.rail} aria-hidden="true" />
        <div className={s.claw} data-phase={phase} style={{ ['--x' as string]: x }} aria-hidden="true">
          <span className={s.cable} />
          <span className={s.head} />
          <span className={s.arms} data-closed={closed || undefined}><b /><b /></span>
          {held && <span className={s.held} style={{ ['--c' as string]: held.color }}><Icon name={held.icon} size={26} /></span>}
        </div>
        <div className={s.chute} aria-hidden="true"><span>OUT</span></div>
        <div className={s.pile} aria-hidden="true">
          {prizes.map((p, i) => (
            <span key={p.slug} className={s.toy} data-gone={held?.slug === p.slug || out === p.slug || undefined}
              style={{ ['--x' as string]: p.x, ['--c' as string]: p.color, ['--r' as string]: `${(i % 2 ? 1 : -1) * (6 + i * 3)}deg` }}>
              <Icon name={p.icon} size={28} />
            </span>
          ))}
          {Array.from({ length: 7 }, (_, i) => <span key={i} className={s.filler} style={{ ['--x' as string]: 0.2 + i * 0.12, ['--h' as string]: `${(i * 67) % 360}deg` }} />)}
        </div>
      </div>
      <div className={s.panel}>
        <button type="button" className={s.dir} aria-label="Move claw left" disabled={busy}
          onPointerDown={() => startHold(-0.02)} onPointerUp={stopHold} onPointerLeave={stopHold} onClick={(e) => e.detail === 0 && move(-0.05)}>
          <Icon name="back" size={22} />
        </button>
        <button type="button" className={s.go} onClick={drop} disabled={busy}>{busy ? '…' : 'Drop'}</button>
        <button type="button" className={s.dir} aria-label="Move claw right" disabled={busy}
          onPointerDown={() => startHold(0.02)} onPointerUp={stopHold} onPointerLeave={stopHold} onClick={(e) => e.detail === 0 && move(0.05)}>
          <Icon name="arrow" size={22} />
        </button>
      </div>
    </div>
  )
}
