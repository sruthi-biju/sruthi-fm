import { useEffect, useRef, useState } from 'react'
import { createPlant, nearestBranch, PALETTES, poke, solve, step, attachedCount, type Plant, type PlantKind, type WindMode } from '../lib/plant'
import { useStation } from '../lib/station'
import s from './PixelPlant.module.css'

const NAMES: Record<PlantKind, string> = { cherry: 'cherry tree', maple: 'maple', bush: 'bush' }

interface Props {
  kind: PlantKind
  wind: WindMode
  dir: number
  seed?: number
  w?: number
  h?: number
  className?: string
}

/**
 * A pixel plant you can shake, pull and leave out in the wind.
 * Click or press Enter to shake. Drag a branch to pull it. Arrow keys push a gust.
 */
export function PixelPlant({ kind, wind, dir, seed = 7, w = 120, h = 100, className }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const plant = useRef<Plant>(createPlant(kind, w, h, seed))
  const settings = useRef({ wind, dir })
  settings.current = { wind, dir }
  const { animate, play } = useStation()
  const [leaves, setLeaves] = useState(() => attachedCount(plant.current))
  const total = plant.current.leaves.length
  const push = useRef(0)

  useEffect(() => {
    plant.current = createPlant(kind, w, h, seed)
  }, [kind, w, h, seed])

  useEffect(() => {
    const c = canvas.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    let raf = 0
    let last = performance.now()
    let tick = 0
    const frame = (now: number) => {
      const p = plant.current
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (animate) {
        const { wind: m, dir: d } = settings.current
        const extra = push.current
        push.current *= 0.92
        for (let i = 0; i < 2; i++) step(p, dt / 2, m, d + extra)
      } else {
        solve(p)
      }
      draw(ctx, p)
      if (++tick % 15 === 0) setLeaves(attachedCount(p))
      if (animate) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [animate, kind, w, h, seed])

  const toPlant = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * w, y: ((e.clientY - r.top) / r.height) * h }
  }
  const down = useRef<{ x: number; y: number; moved: boolean } | null>(null)

  return (
    <figure className={`${s.wrap} ${className ?? ''}`}>
      <canvas
        ref={canvas}
        width={w}
        height={h}
        className={s.canvas}
        tabIndex={0}
        role="img"
        aria-label={`Pixel ${NAMES[kind]} with ${leaves} of ${total} leaves on its branches. Click or press Enter to shake it, drag a branch to pull it, and use the arrow keys for a gust.`}
        onPointerDown={(e) => {
          if (!animate) return
          const pt = toPlant(e)
          down.current = { ...pt, moved: false }
          const b = nearestBranch(plant.current, pt.x, pt.y)
          if (b >= 0) {
            plant.current.grab = { b, ...pt }
            ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
          }
        }}
        onPointerMove={(e) => {
          const g = plant.current.grab
          if (!g || !down.current) return
          const pt = toPlant(e)
          if (Math.hypot(pt.x - down.current.x, pt.y - down.current.y) > 2) down.current.moved = true
          g.x = pt.x
          g.y = pt.y
        }}
        onPointerUp={(e) => {
          const d = down.current
          plant.current.grab = null
          down.current = null
          if (!animate || !d) return
          if (!d.moved) {
            const pt = toPlant(e)
            poke(plant.current, pt.x, pt.y, 1.4)
            play('soft')
          }
        }}
        onPointerCancel={() => { plant.current.grab = null; down.current = null }}
        onKeyDown={(e) => {
          if (!animate) return
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            const p = plant.current
            poke(p, p.baseX + (Math.random() - 0.5) * 30, p.ground - h * 0.55, 1.6)
            play('soft')
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault()
            push.current = e.key === 'ArrowLeft' ? -2.2 : 2.2
          }
        }}
      />
      <figcaption className={s.cap}>
        <span>{NAMES[kind]}</span>
        <span aria-hidden="true">{leaves}/{total} leaves</span>
      </figcaption>
    </figure>
  )
}

function draw(ctx: CanvasRenderingContext2D, p: Plant) {
  const pal = PALETTES[p.kind]
  ctx.clearRect(0, 0, p.w, p.h)
  // ground
  ctx.fillStyle = '#2a1d3f'
  ctx.fillRect(0, p.ground + 1, p.w, p.h - p.ground)
  ctx.fillStyle = '#3c2d5c'
  for (let x = 0; x < p.w; x += 3) ctx.fillRect(x, p.ground + 1 + ((x * 7) % 3 === 0 ? 1 : 0), 2, 1)
  // fallen leaves under the tree
  for (const l of p.leaves) {
    if (l.state !== 'ground') continue
    ctx.globalAlpha = Math.max(0.25, 1 - l.timer / 9)
    ctx.fillStyle = pal.leaves[l.color]
    ctx.fillRect(Math.round(l.x), Math.round(l.y), 2, 1)
  }
  ctx.globalAlpha = 1
  // branches, thick first
  const order = [...p.branches].sort((a, b) => b.thick - a.thick)
  for (const b of order) {
    const steps = Math.ceil(b.len)
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const x = b.x0 + (b.x1 - b.x0) * t
      const y = b.y0 + (b.y1 - b.y0) * t
      const th = Math.max(1, Math.round(b.thick * (1 - t * 0.35)))
      ctx.fillStyle = pal.bark
      ctx.fillRect(Math.round(x - th / 2), Math.round(y - th / 2), th, th)
      if (th >= 3) {
        ctx.fillStyle = pal.barkHi
        ctx.fillRect(Math.round(x - th / 2), Math.round(y - th / 2), 1, th)
      }
    }
  }
  // attached and falling leaves
  for (const l of p.leaves) {
    if (l.state === 'ground') continue
    const x = Math.round(l.x)
    const y = Math.round(l.y)
    ctx.fillStyle = pal.leaves[l.color]
    if (l.state === 'on') {
      const sz = l.grow < 1 ? (l.grow > 0.5 ? 1 : 0) : 2
      if (!sz) continue
      ctx.fillRect(x, y, sz, sz)
      if (sz === 2 && l.color % 2 === 0) ctx.fillRect(x + 1, y - 1, 1, 1)
    } else {
      const flip = Math.sin(p.time * 8 + l.phase) > 0
      ctx.fillRect(x, y, flip ? 2 : 1, flip ? 1 : 2)
    }
  }
}
