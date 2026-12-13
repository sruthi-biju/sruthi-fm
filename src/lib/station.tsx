import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { closeAudio, sounds, type SoundName } from './audio'
import type { StationId } from './stations'

interface TuneEvent { station: StationId; id: number }

interface StationCtx {
  reducedMotion: boolean
  paused: boolean
  setPaused: (v: boolean) => void
  /** True when ambient animation may run: not paused, tab visible. */
  animate: boolean
  soundOn: boolean
  setSoundOn: (v: boolean) => void
  play: (s: SoundName) => void
  tuneEvent: TuneEvent | null
  tune: (station: StationId) => void
}

const Ctx = createContext<StationCtx | null>(null)

const read = (k: string) => {
  try {
    return localStorage.getItem(k)
  } catch {
    return null
  }
}
const write = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v)
  } catch {
    /* private mode */
  }
}

export function StationProvider({ children }: { children: ReactNode }) {
  const mq = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null
  const [reducedMotion, setReduced] = useState(!!mq?.matches)
  const stored = read('sfm-paused')
  const [paused, setPausedState] = useState(stored === null ? !!mq?.matches : stored === '1')
  const [visible, setVisible] = useState(typeof document === 'undefined' || document.visibilityState === 'visible')
  const [soundOn, setSoundState] = useState(false)
  const [tuneEvent, setTune] = useState<TuneEvent | null>(null)
  const seq = useRef(0)

  useEffect(() => {
    if (!mq) return
    const on = () => {
      setReduced(mq.matches)
      if (mq.matches) setPausedState(true)
    }
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [mq])

  useEffect(() => {
    const on = () => setVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', on)
    return () => document.removeEventListener('visibilitychange', on)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.motion = paused ? 'paused' : 'on'
  }, [paused])

  const setPaused = useCallback((v: boolean) => {
    setPausedState(v)
    write('sfm-paused', v ? '1' : '0')
  }, [])

  const setSoundOn = useCallback((v: boolean) => {
    setSoundState(v)
    if (v) sounds.confirm()
    else closeAudio()
  }, [])

  const soundRef = useRef(soundOn)
  soundRef.current = soundOn
  const play = useCallback((s: SoundName) => {
    if (soundRef.current) sounds[s]()
  }, [])

  const tune = useCallback(
    (station: StationId) => {
      play('tune')
      seq.current += 1
      setTune({ station, id: seq.current })
    },
    [play],
  )

  const value = useMemo(
    () => ({ reducedMotion, paused, setPaused, animate: !paused && visible, soundOn, setSoundOn, play, tuneEvent, tune }),
    [reducedMotion, paused, setPaused, visible, soundOn, setSoundOn, play, tuneEvent, tune],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStation() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useStation outside StationProvider')
  return c
}
