import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { projects } from '../content'
import { useStation } from '../lib/station'
import { DIAL_MAX, DIAL_MIN, freqToPct, nearestStation, STATIONS, type Station, type StationId } from '../lib/stations'
import { useInterval } from '../lib/useInterval'
import s from './Tuner.module.css'

interface Props { onPreview: (id: StationId | null) => void }

const TICKS = Array.from({ length: (DIAL_MAX - DIAL_MIN) * 2 + 1 }, (_, i) => DIAL_MIN + i / 2)

export function Tuner({ onPreview }: Props) {
  const navigate = useNavigate()
  const { tune, play, animate } = useStation()
  const [freq, setFreq] = useState(88.4)
  const [dragging, setDragging] = useState(false)
  const track = useRef<HTMLDivElement>(null)
  const near = nearestStation(freq)
  const signal = Math.max(0, 1 - Math.abs(near.freq - freq) / 1.2)

  const go = (st: Station) => {
    setFreq(st.freq)
    onPreview(st.id === 'home' ? null : st.id)
    if (st.id === 'home') return
    tune(st.id)
    navigate(st.path) // navigation starts immediately; the flash plays on top
  }

  const freqAt = (clientX: number) => {
    const r = track.current!.getBoundingClientRect()
    const p = Math.max(0, Math.min(1, (clientX - r.left) / r.width))
    return DIAL_MIN + p * (DIAL_MAX - DIAL_MIN)
  }

  const onKey = (e: React.KeyboardEvent) => {
    const i = STATIONS.indexOf(near)
    let next: Station | undefined
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = STATIONS[Math.min(STATIONS.length - 1, i + (near.freq > freq - 0.05 ? 1 : 0))]
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = STATIONS[Math.max(0, i - (near.freq < freq + 0.05 ? 1 : 0))]
    if (e.key === 'Home') next = STATIONS[0]
    if (e.key === 'End') next = STATIONS[STATIONS.length - 1]
    if (next) {
      e.preventDefault()
      setFreq(next.freq)
      onPreview(next.id === 'home' ? null : next.id)
      play('click')
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      go(near)
    }
  }

  // Radio text: cycles through published project titles like an RDS display.
  const rds = useMemo(() => projects.filter((p) => p.category !== 'side-quests').map((p) => p.title), [])
  const [rdsIndex, setRdsIndex] = useState(0)
  useInterval(() => setRdsIndex((i) => (i + 1) % Math.max(1, rds.length)), 3600, animate && rds.length > 1)

  // Kochi local time for the strip.
  const [clock, setClock] = useState(() => kochiTime())
  useInterval(() => setClock(kochiTime()), 15_000, true)

  useEffect(() => () => onPreview(null), [onPreview])

  return (
    <div className={s.strip}>
      <div className={s.readout} aria-live="polite">
        <span className={s.fm}>FM</span> {freq.toFixed(1)}
      </div>
      <div className={s.dialWrap}>
        <div
          ref={track}
          className={s.track}
          role="slider"
          tabIndex={0}
          aria-label="Tuning dial. Arrow keys move between stations, Enter tunes in."
          aria-valuemin={DIAL_MIN}
          aria-valuemax={DIAL_MAX}
          aria-valuenow={Number(freq.toFixed(1))}
          aria-valuetext={`${freq.toFixed(1)} FM${signal > 0.9 ? ', ' + near.label : ', static'}`}
          onKeyDown={onKey}
          onPointerDown={(e) => {
            ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
            setDragging(true)
            setFreq(freqAt(e.clientX))
          }}
          onPointerMove={(e) => {
            if (!dragging) return
            const f = freqAt(e.clientX)
            setFreq(f)
            const n = nearestStation(f)
            onPreview(Math.abs(n.freq - f) < 0.8 && n.id !== 'home' ? n.id : null)
          }}
          onPointerUp={(e) => {
            if (!dragging) return
            setDragging(false)
            go(nearestStation(freqAt(e.clientX)))
          }}
          onPointerCancel={() => setDragging(false)}
        >
          <div className={s.ticks} aria-hidden="true">
            {TICKS.map((t) => (
              <span key={t} className={t % 2 === 0 ? s.major : s.minor} style={{ left: `${freqToPct(t)}%` }}>
                {t % 2 === 0 && <em>{t.toFixed(1)}</em>}
              </span>
            ))}
          </div>
          <span className={s.needle} style={{ left: `${freqToPct(freq)}%` }} data-dragging={dragging || undefined} aria-hidden="true" />
        </div>
        <ul className={s.presets} aria-label="Stations">
          {STATIONS.filter((st) => st.id !== 'home').map((st) => (
            <li key={st.id} style={{ left: `${freqToPct(st.freq)}%` }}>
              <Link
                to={st.path}
                className={s.preset}
                data-on={near.id === st.id && signal > 0.9 ? true : undefined}
                onClick={(e) => {
                  e.preventDefault()
                  go(st)
                }}
                onMouseEnter={() => onPreview(st.id)}
                onFocus={() => onPreview(st.id)}
                onMouseLeave={() => onPreview(null)}
                onBlur={() => onPreview(null)}
              >
                <span className="mono">{st.freq.toFixed(1)}</span> {st.short}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className={s.meters} aria-hidden="true" style={{ ['--amp' as string]: String(0.25 + signal * 0.75) }} data-static={signal < 0.5 || undefined}>
        {Array.from({ length: 26 }, (_, i) => (
          <span key={i} style={{ animationDelay: `${(i * 137) % 900}ms` }} />
        ))}
      </div>
      <div className={s.rds}>
        <span className={s.rdsLabel}>KOCHI {clock}</span>
        {rds.length > 0 && (
          <span className={s.rdsText} key={rdsIndex}>
            On air: {rds[rdsIndex % rds.length]}
          </span>
        )}
      </div>
    </div>
  )
}

function kochiTime() {
  try {
    return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date()) + ' IST'
  } catch {
    return ''
  }
}
