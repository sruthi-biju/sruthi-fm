import { useEffect, useRef, useState } from 'react'
import type { Kind, Stage } from './stage'
import s from './ModelCanvas.module.css'

interface Props {
  kind: Kind
  /** Tech only: 0 assembled, 1 separated. */
  progress?: number
  reduced?: boolean
  onHit?: (i: number) => void
  onStage?: (stage: Stage | null) => void
  label: string
}

/** Lazy Three.js foreground. Shows a still poster until the scene is ready, or if WebGL is unavailable. */
export function ModelCanvas({ kind, progress = 0, reduced = false, onHit, onStage, label }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const stage = useRef<Stage | null>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const prog = useRef(progress)
  prog.current = progress
  const red = useRef(reduced)
  red.current = reduced

  useEffect(() => {
    let gone = false
    let ro: ResizeObserver | undefined
    import('./stage').then(async ({ createStage, webglOk }) => {
      if (gone || !ref.current) return
      if (!webglOk()) { setFailed(true); return }
      const st = await createStage(kind, ref.current, { reduced: () => red.current })
      if (gone) { st.dispose(); return }
      stage.current = st
      st.setProgress(prog.current)
      setReady(true)
      onStage?.(st)
      ro = new ResizeObserver(() => st.resize())
      ro.observe(ref.current.parentElement!)
    }).catch(() => !gone && setFailed(true))
    return () => {
      gone = true
      ro?.disconnect()
      stage.current?.dispose()
      stage.current = null
      onStage?.(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind])

  useEffect(() => { stage.current?.setProgress(progress) }, [progress])

  const interactive = kind !== 'tech'
  return (
    <div className={s.wrap} data-kind={kind} data-ready={ready || undefined}>
      {!ready && (
        <picture aria-hidden="true">
          <source media="(max-width: 720px)" srcSet={`/3d/poster-${kind}-m.webp`} />
          <img className={s.poster} src={`/3d/poster-${kind}.webp`} alt="" onError={(e) => (e.currentTarget.style.display = 'none')} />
        </picture>
      )}
      {!failed && (
        <canvas
          ref={ref}
          className={s.canvas}
          role="img"
          aria-label={label}
          data-interactive={interactive || undefined}
          onPointerMove={(e) => {
            if (reduced || e.pointerType === 'touch' || !stage.current) return
            stage.current.pointer(e.clientX, e.clientY)
            if (kind === 'quests') return
            if (interactive) e.currentTarget.style.cursor = stage.current.hit(e.clientX, e.clientY) >= 0 ? 'pointer' : ''
          }}
          onClick={(e) => {
            if (stage.current?.claw) { stage.current.claw.aimAndDrop(e.clientX, e.clientY); return }
            const i = stage.current?.hit(e.clientX, e.clientY) ?? -1
            if (i >= 0) onHit?.(i)
          }}
        />
      )}
    </div>
  )
}
